import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { checkApprovalAuthority } from '@/server/commercial/commercial-engine';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const DecisionSchema = z.object({
  status: z.enum(['APPROVED', 'QUERIED', 'REJECTED', 'CONVERTED']),
  note: z.string().max(500).optional(),
  convertTarget: z.enum(['WORK_ORDER', 'PURCHASE_ORDER']).optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('quotes:approve');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  if (ctx.isDemo) {
    return NextResponse.json({ ok: true, persisted: 'DEMO_LOCAL' });
  }

  const { id } = await params;
  try {
    const body = await req.json();
    const parsed = DecisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid quote decision.' }, { status: 400 });
    }

    const sb = getServiceSupabaseClient();
    if (!sb) {
      return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
    }

    const { data: quote, error: fetchErr } = await sb
      .from('quotes')
      .select('*')
      .eq('id', id)
      .eq('organisation_id', ctx.organisationId)
      .single();

    if (fetchErr || !quote) {
      return NextResponse.json({ error: 'Quote not found in your organisation.' }, { status: 404 });
    }

    let authorityUsed = 'Commercial Query';
    const quoteAmount = Number(quote.net_amount_gbp || quote.amount_gbp || 0);

    if (parsed.data.status === 'APPROVED') {
      const { data: threshold } = await sb
        .from('approval_thresholds')
        .select('max_quote_gbp')
        .eq('organisation_id', ctx.organisationId)
        .eq('role', ctx.role)
        .single();

      const authCheck = checkApprovalAuthority({
        role: ctx.role,
        amountGbp: quoteAmount,
        configuredLimitGbp: threshold?.max_quote_gbp ?? 10000,
      });

      if (!authCheck.authorised) {
        return NextResponse.json({ error: authCheck.reason }, { status: 403 });
      }
      authorityUsed = authCheck.authorityLabel;
    }

    const updates: Record<string, unknown> = {
      status: parsed.data.status,
      approved_by_id: ctx.userId,
      approved_at: new Date().toISOString(),
    };
    if (parsed.data.note) {
      updates.query_notes = parsed.data.note;
    }

    if (parsed.data.status === 'CONVERTED' && parsed.data.convertTarget === 'PURCHASE_ORDER') {
      const poNumber = `TAFM-PO-${Math.floor(10000 + Math.random() * 90000)}`;
      const { data: po } = await sb
        .from('purchase_orders')
        .insert({
          organisation_id: ctx.organisationId,
          site_id: quote.site_id,
          quote_id: quote.id,
          po_number: poNumber,
          title: quote.title,
          committed_gbp: quoteAmount,
          status: 'ISSUED',
        })
        .select('id')
        .single();
      if (po) updates.converted_po_id = po.id;
      authorityUsed = 'Quote Converted to Purchase Order';
    }

    await sb.from('quotes').update(updates).eq('id', id);

    await sb.from('commercial_approval_logs').insert({
      organisation_id: ctx.organisationId,
      entity_type: 'QUOTE',
      entity_id: id,
      decision: parsed.data.status,
      amount_gbp: quoteAmount,
      authority_used: authorityUsed,
      approved_by_id: ctx.userId,
      approved_by_name: ctx.fullName,
      note: parsed.data.note ?? null,
    });

    await recordAuditLog({
      organisationId: ctx.organisationId,
      actorId: ctx.userId,
      action: `QUOTE_${parsed.data.status}`,
      entityType: 'QUOTE',
      entityId: id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
