import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import {
  validateStatusTransition,
  type OperationalStatus,
} from '@/server/operations/work-order-lifecycle';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const PatchWorkOrderSchema = z.object({
  toStatus: z
    .enum([
      'REPORTED',
      'TRIAGED',
      'APPROVED',
      'ASSIGNED',
      'ACCEPTED',
      'IN_PROGRESS',
      'ON_HOLD',
      'COMPLETED',
      'VERIFIED',
      'CLOSED',
      'CANCELLED',
    ])
    .optional(),
  assignedEngineerId: z.string().uuid().nullable().optional(),
  assignedSupplierId: z.string().uuid().nullable().optional(),
  appointmentAt: z.string().optional(),
  pauseReason: z.string().optional(),
  resumeSla: z.boolean().optional(),
  completionNotes: z.string().optional(),
  cancelledReason: z.string().optional(),
  note: z.string().max(1000).optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('jobs:update_status', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  const { id } = await params;
  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const parsed = PatchWorkOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid work order update payload.' }, { status: 400 });
    }

    const { data: existing, error: fetchErr } = await sb
      .from('work_orders')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !existing) {
      return NextResponse.json({ error: 'Work order not found.' }, { status: 404 });
    }

    if (ctx.role !== 'TAFM_ADMIN' && existing.organisation_id !== ctx.organisationId) {
      return NextResponse.json({ error: 'Forbidden: cross-tenant access denied.' }, { status: 403 });
    }

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const fromStatus = (existing.status === 'LOGGED'
      ? 'REPORTED'
      : existing.status === 'DISPATCHED'
      ? 'ASSIGNED'
      : existing.status) as OperationalStatus;

    if (parsed.data.toStatus) {
      const check = validateStatusTransition(fromStatus, parsed.data.toStatus, ctx.role);
      if (!check.allowed) {
        return NextResponse.json({ error: check.reason }, { status: 400 });
      }
      updates.status = parsed.data.toStatus;
      if (parsed.data.toStatus === 'VERIFIED') {
        updates.client_verified_by_id = ctx.userId;
        updates.client_verified_at = new Date().toISOString();
      }
      if (parsed.data.toStatus === 'CANCELLED' && parsed.data.cancelledReason) {
        updates.cancelled_reason = parsed.data.cancelledReason;
      }
      if (
        (fromStatus === 'CLOSED' || fromStatus === 'CANCELLED') &&
        parsed.data.toStatus === 'TRIAGED'
      ) {
        updates.reopened_count = (existing.reopened_count ?? 0) + 1;
      }
    }

    if (parsed.data.assignedEngineerId !== undefined) {
      updates.assigned_engineer_id = parsed.data.assignedEngineerId;
    }
    if (parsed.data.assignedSupplierId !== undefined) {
      updates.assigned_supplier_id = parsed.data.assignedSupplierId;
    }
    if (parsed.data.appointmentAt) {
      updates.appointment_at = parsed.data.appointmentAt;
    }
    if (parsed.data.completionNotes) {
      updates.completion_notes = parsed.data.completionNotes;
    }

    const { error: updErr } = await sb.from('work_orders').update(updates).eq('id', id);
    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 500 });
    }

    // Handle SLA Pause / Resume
    if (parsed.data.pauseReason) {
      await sb
        .from('work_order_sla_tracking')
        .update({
          paused_at: new Date().toISOString(),
          pause_reason: parsed.data.pauseReason,
          breach_status: 'PAUSED',
        })
        .eq('work_order_id', id);
    } else if (parsed.data.resumeSla) {
      const { data: sla } = await sb
        .from('work_order_sla_tracking')
        .select('*')
        .eq('work_order_id', id)
        .single();
      if (sla?.paused_at) {
        const pausedMins = Math.max(
          0,
          Math.round((Date.now() - new Date(sla.paused_at).getTime()) / 60_000)
        );
        await sb
          .from('work_order_sla_tracking')
          .update({
            paused_at: null,
            pause_reason: null,
            total_paused_minutes: (sla.total_paused_minutes ?? 0) + pausedMins,
            breach_status: 'ON_TRACK',
          })
          .eq('work_order_id', id);
      }
    }

    // Immutable work_order_events & audit_logs
    await sb.from('work_order_events').insert({
      work_order_id: id,
      organisation_id: existing.organisation_id,
      actor_id: ctx.userId,
      actor_name: ctx.fullName,
      event_type: parsed.data.toStatus ? 'STATUS_CHANGE' : 'ASSIGNMENT',
      from_status: fromStatus,
      to_status: parsed.data.toStatus ?? fromStatus,
      note:
        parsed.data.note ||
        (parsed.data.toStatus
          ? `Transitioned from ${fromStatus} to ${parsed.data.toStatus}.`
          : 'Work order updated.'),
    });

    await recordAuditLog({
      organisationId: existing.organisation_id,
      actorId: ctx.userId,
      action: parsed.data.toStatus ? `WO_${parsed.data.toStatus}` : 'WO_UPDATED',
      entityType: 'WORK_ORDER',
      entityId: id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
