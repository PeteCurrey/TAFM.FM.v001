import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const ActionSchema = z.object({
  actionType: z.enum([
    'DRAFT_WORK_ORDER',
    'SUPPLIER_INSTRUCTION',
    'CLIENT_UPDATE',
    'REMEDIAL_PROPOSAL',
    'COMPLIANCE_REMINDER',
    'MONTHLY_REPORT',
  ]),
  title: z.string().min(3),
  payload: z.record(z.unknown()).default({}),
  confirm: z.boolean().default(false),
});

export async function POST(req: Request) {
  const auth = await requireApiAuth('ai:use');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = ActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid AI action payload.' }, { status: 400 });
    }

    if (!parsed.data.confirm) {
      return NextResponse.json({
        ok: true,
        status: 'PENDING_CONFIRMATION',
        requiresHumanConfirmation: true,
        message: 'Draft prepared. Explicit user confirmation is required before execution.',
      });
    }

    if (!auth.ctx.isDemo) {
      const sb = getServiceSupabaseClient();
      if (sb) {
        const { data } = await sb
          .from('ai_draft_actions')
          .insert({
            organisation_id: auth.ctx.organisationId,
            created_by_id: auth.ctx.userId,
            action_type: parsed.data.actionType,
            title: parsed.data.title,
            payload_json: parsed.data.payload,
            status: 'CONFIRMED',
            confirmed_by_id: auth.ctx.userId,
            confirmed_at: new Date().toISOString(),
          })
          .select('id')
          .single();

        await recordAuditLog({
          organisationId: auth.ctx.organisationId,
          actorId: auth.ctx.userId,
          action: `AI_ACTION_CONFIRMED_${parsed.data.actionType}`,
          entityType: 'AI_DRAFT_ACTION',
          entityId: data?.id || 'draft',
          ipAddress: getClientIp(req),
        });
      }
    }

    return NextResponse.json({
      ok: true,
      status: 'CONFIRMED',
      message: `Action "${parsed.data.title}" confirmed by ${auth.ctx.fullName}.`,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process AI action.' }, { status: 500 });
  }
}
