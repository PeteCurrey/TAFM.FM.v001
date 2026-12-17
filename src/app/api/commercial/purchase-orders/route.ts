import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { checkApprovalAuthority } from '@/server/commercial/commercial-engine';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const CreatePoSchema = z.object({
  title: z.string().trim().min(3),
  committedGbp: z.number().nonnegative(),
  siteId: z.string().uuid().nullable().optional(),
  contractId: z.string().uuid().nullable().optional(),
  workOrderId: z.string().uuid().nullable().optional(),
  supplierOrgId: z.string().uuid().nullable().optional(),
});

const PatchPoSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(['APPROVE', 'CONFIRM_DELIVERY', 'MATCH_INVOICE']),
});

export async function POST(req: Request) {
  const auth = await requireApiAuth('quotes:approve', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const parsed = CreatePoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid purchase requisition payload.' }, { status: 400 });
    }

    const poNumber = `TAFM-PO-${Math.floor(10000 + Math.random() * 90000)}`;
    const { data, error } = await sb
      .from('purchase_orders')
      .insert({
        organisation_id: auth.ctx.organisationId,
        po_number: poNumber,
        title: parsed.data.title,
        committed_gbp: parsed.data.committedGbp,
        site_id: parsed.data.siteId ?? null,
        contract_id: parsed.data.contractId ?? null,
        work_order_id: parsed.data.workOrderId ?? null,
        supplier_org_id: parsed.data.supplierOrgId ?? null,
        status: 'PENDING_APPROVAL',
      })
      .select('id, po_number')
      .single();

    if (error || !data) {
      return NextResponse.json({ error: error?.message || 'Failed to create PO.' }, { status: 500 });
    }

    await recordAuditLog({
      organisationId: auth.ctx.organisationId,
      actorId: auth.ctx.userId,
      action: 'PO_REQUISITION_CREATED',
      entityType: 'PURCHASE_ORDER',
      entityId: data.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true, id: data.id, poNumber: data.po_number });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const auth = await requireApiAuth('quotes:approve', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const parsed = PatchPoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid PO update payload.' }, { status: 400 });
    }

    const { data: po } = await sb
      .from('purchase_orders')
      .select('*')
      .eq('id', parsed.data.id)
      .eq('organisation_id', auth.ctx.organisationId)
      .single();

    if (!po) {
      return NextResponse.json({ error: 'Purchase order not found.' }, { status: 404 });
    }

    if (parsed.data.action === 'APPROVE') {
      const { data: threshold } = await sb
        .from('approval_thresholds')
        .select('max_po_gbp')
        .eq('organisation_id', auth.ctx.organisationId)
        .eq('role', auth.ctx.role)
        .single();

      const authCheck = checkApprovalAuthority({
        role: auth.ctx.role,
        amountGbp: Number(po.committed_gbp ?? 0),
        configuredLimitGbp: threshold?.max_po_gbp ?? 10000,
      });

      if (!authCheck.authorised) {
        return NextResponse.json({ error: authCheck.reason }, { status: 403 });
      }

      await sb.from('purchase_orders').update({ status: 'ISSUED' }).eq('id', po.id);
      await sb.from('commercial_approval_logs').insert({
        organisation_id: auth.ctx.organisationId,
        entity_type: 'PURCHASE_ORDER',
        entity_id: po.id,
        decision: 'APPROVED',
        amount_gbp: po.committed_gbp,
        authority_used: authCheck.authorityLabel,
        approved_by_id: auth.ctx.userId,
        approved_by_name: auth.ctx.fullName,
      });
    } else if (parsed.data.action === 'CONFIRM_DELIVERY') {
      await sb
        .from('purchase_orders')
        .update({
          status: 'DELIVERED',
          delivery_confirmed_at: new Date().toISOString(),
          delivery_confirmed_by_id: auth.ctx.userId,
        })
        .eq('id', po.id);
    } else if (parsed.data.action === 'MATCH_INVOICE') {
      await sb
        .from('purchase_orders')
        .update({ status: 'INVOICED', invoice_matched: true })
        .eq('id', po.id);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
