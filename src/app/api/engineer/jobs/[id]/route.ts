import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import {
  validateStatusTransition,
  type OperationalStatus,
} from '@/server/operations/work-order-lifecycle';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';
import { z } from 'zod';

const SyncSchema = z.object({
  toStatus: z.enum(['ACCEPTED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED']).optional(),
  completionNotes: z.string().optional(),
  checklist: z.array(z.object({ label: z.string(), checked: z.boolean() })).optional(),
  materials: z
    .array(
      z.object({
        itemType: z.enum(['LABOUR', 'MATERIAL']),
        description: z.string().min(1),
        quantity: z.number().positive(),
        unitCostGbp: z.number().nonnegative(),
      })
    )
    .optional(),
  beforePhotoDataUrl: z.string().optional(),
  afterPhotoDataUrl: z.string().optional(),
  signatureDataUrl: z.string().optional(),
  capturedOffline: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('jobs:update_status');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  const { id } = await params;

  if (ctx.isDemo) {
    return NextResponse.json({ ok: true, synced: 'DEMO_LOCAL' });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const parsed = SyncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid field job sheet payload.' }, { status: 400 });
    }

    const { data: wo, error: woErr } = await sb
      .from('work_orders')
      .select('*')
      .eq('id', id)
      .single();

    if (woErr || !wo) {
      return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
    }

    if (ctx.role !== 'TAFM_ADMIN' && wo.assigned_engineer_id !== ctx.userId) {
      return NextResponse.json({ error: 'Forbidden: job is not assigned to you.' }, { status: 403 });
    }

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const fromStatus = (wo.status === 'DISPATCHED' ? 'ASSIGNED' : wo.status) as OperationalStatus;

    if (parsed.data.toStatus) {
      const check = validateStatusTransition(fromStatus, parsed.data.toStatus, ctx.role);
      if (!check.allowed) {
        return NextResponse.json({ error: check.reason }, { status: 400 });
      }
      updates.status = parsed.data.toStatus;
      if (parsed.data.toStatus === 'COMPLETED') {
        updates.completed_at = new Date().toISOString();
      }
    }

    if (parsed.data.completionNotes) {
      updates.completion_notes = parsed.data.completionNotes;
    }

    let addLabour = 0;
    let addMaterial = 0;
    if (parsed.data.materials && parsed.data.materials.length > 0) {
      const rows = parsed.data.materials.map((m) => {
        const total = Number((m.quantity * m.unitCostGbp).toFixed(2));
        if (m.itemType === 'LABOUR') addLabour += total;
        else addMaterial += total;
        return {
          work_order_id: id,
          organisation_id: wo.organisation_id,
          item_type: m.itemType,
          description: m.description,
          quantity: m.quantity,
          unit_cost_gbp: m.unitCostGbp,
          total_cost_gbp: total,
          recorded_by_id: ctx.userId,
        };
      });
      await sb.from('work_order_materials').insert(rows);
      updates.labour_cost_gbp = Number(wo.labour_cost_gbp ?? 0) + addLabour;
      updates.material_cost_gbp = Number(wo.material_cost_gbp ?? 0) + addMaterial;
    }

    await sb.from('work_orders').update(updates).eq('id', id);

    // Record evidence rows
    const evidenceRows: Array<Record<string, unknown>> = [];
    if (parsed.data.checklist) {
      evidenceRows.push({
        work_order_id: id,
        organisation_id: wo.organisation_id,
        evidence_type: 'CHECKLIST',
        payload_json: { items: parsed.data.checklist },
        captured_offline: Boolean(parsed.data.capturedOffline),
        uploaded_by_id: ctx.userId,
      });
    }
    if (parsed.data.beforePhotoDataUrl) {
      evidenceRows.push({
        work_order_id: id,
        organisation_id: wo.organisation_id,
        evidence_type: 'BEFORE_PHOTO',
        payload_json: { preview: parsed.data.beforePhotoDataUrl.slice(0, 200) },
        captured_offline: Boolean(parsed.data.capturedOffline),
        uploaded_by_id: ctx.userId,
      });
    }
    if (parsed.data.afterPhotoDataUrl) {
      evidenceRows.push({
        work_order_id: id,
        organisation_id: wo.organisation_id,
        evidence_type: 'AFTER_PHOTO',
        payload_json: { preview: parsed.data.afterPhotoDataUrl.slice(0, 200) },
        captured_offline: Boolean(parsed.data.capturedOffline),
        uploaded_by_id: ctx.userId,
      });
    }
    if (parsed.data.signatureDataUrl) {
      evidenceRows.push({
        work_order_id: id,
        organisation_id: wo.organisation_id,
        evidence_type: 'SIGNATURE',
        payload_json: { signed: true },
        captured_offline: Boolean(parsed.data.capturedOffline),
        uploaded_by_id: ctx.userId,
      });
    }

    if (evidenceRows.length > 0) {
      await sb.from('work_order_evidence').insert(evidenceRows);
    }

    await sb.from('work_order_events').insert({
      work_order_id: id,
      organisation_id: wo.organisation_id,
      actor_id: ctx.userId,
      actor_name: ctx.fullName,
      event_type: parsed.data.toStatus ? 'STATUS_CHANGE' : 'EVIDENCE',
      from_status: fromStatus,
      to_status: parsed.data.toStatus ?? fromStatus,
      note: parsed.data.capturedOffline
        ? 'Field update synchronised from offline engineer device.'
        : 'Field engineer job sheet updated.',
    });

    await recordAuditLog({
      organisationId: wo.organisation_id,
      actorId: ctx.userId,
      action: 'ENGINEER_JOB_SYNC',
      entityType: 'WORK_ORDER',
      entityId: id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to sync job sheet.' }, { status: 500 });
  }
}
