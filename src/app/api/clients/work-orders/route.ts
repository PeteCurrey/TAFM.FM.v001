import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { canAccessOrganisationRecord } from '@/server/security/rbac';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const CreateWoSchema = z.object({
  siteId: z.string().min(1),
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(3).max(2000),
  trade: z.string().trim().min(2).max(100),
  priority: z.enum(['P1_EMERGENCY', 'P2_URGENT', 'P3_ROUTINE', 'P4_PLANNED']),
  accessNotes: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  const auth = await requireApiAuth('jobs:create');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  if (ctx.isDemo) {
    return NextResponse.json({ ok: true, persisted: 'DEMO_LOCAL' });
  }

  try {
    const body = await req.json();
    const parsed = CreateWoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid work order payload.' }, { status: 400 });
    }

    if (!canAccessOrganisationRecord(ctx, ctx.organisationId, parsed.data.siteId)) {
      return NextResponse.json({ error: 'Forbidden: site outside tenant scope.' }, { status: 403 });
    }

    const sb = getServiceSupabaseClient();
    if (!sb) {
      return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
    }

    const woNumber = `TAFM-WO-${Math.floor(5000 + Math.random() * 9000)}`;
    const hours =
      parsed.data.priority === 'P1_EMERGENCY'
        ? 4
        : parsed.data.priority === 'P2_URGENT'
        ? 24
        : 120;
    const slaDueAt = new Date(Date.now() + hours * 3600 * 1000).toISOString();

    const { data, error } = await sb
      .from('work_orders')
      .insert({
        organisation_id: ctx.organisationId,
        site_id: parsed.data.siteId,
        wo_number: woNumber,
        title: parsed.data.title,
        description: parsed.data.description,
        trade: parsed.data.trade,
        priority: parsed.data.priority,
        status: 'DISPATCHED',
        reported_by_id: ctx.userId,
        sla_due_at: slaDueAt,
        data_origin: 'USER_SUBMITTED',
      })
      .select('id, wo_number')
      .single();

    if (error || !data) {
      return NextResponse.json({ error: error?.message || 'Failed to save work order.' }, { status: 500 });
    }

    await recordAuditLog({
      organisationId: ctx.organisationId,
      actorId: ctx.userId,
      action: 'WORK_ORDER_CREATED',
      entityType: 'WORK_ORDER',
      entityId: data.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true, id: data.id, woNumber: data.wo_number });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
