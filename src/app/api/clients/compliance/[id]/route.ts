import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import {
  evaluateComplianceRadarStatus,
  validateComplianceTransition,
  type ComplianceLifecycleStage,
} from '@/server/compliance/compliance-lifecycle';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const PatchInspectionSchema = z.object({
  toStage: z
    .enum([
      'REQUIREMENT_CREATED',
      'SCHEDULED',
      'INSPECTION_BOOKED',
      'INSPECTION_COMPLETED',
      'EVIDENCE_SUBMITTED',
      'REVIEWED',
      'COMPLIANT',
      'REMEDIAL_ACTION_REQUIRED',
      'VERIFIED',
      'CLOSED',
    ])
    .optional(),
  inspectionDate: z.string().optional(),
  expiryDate: z.string().optional(),
  competentPerson: z.string().optional(),
  competentOrganisation: z.string().optional(),
  certificateNumber: z.string().optional(),
  findings: z.string().optional(),
  defectsCount: z.number().int().nonnegative().optional(),
  remedialAction: z
    .object({
      title: z.string().min(3),
      severity: z.enum(['C1_DANGER', 'C2_URGENT', 'C3_IMPROVEMENT', 'ADVISORY']),
      dueDate: z.string(),
    })
    .optional(),
  note: z.string().max(1000).optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('compliance:view', { disallowDemo: true });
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
    const parsed = PatchInspectionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid compliance update payload.' }, { status: 400 });
    }

    const { data: existing, error: fetchErr } = await sb
      .from('compliance_inspections')
      .select('*, requirement:compliance_requirements(applicability_status, reminder_days_before)')
      .eq('id', id)
      .single();

    if (fetchErr || !existing) {
      return NextResponse.json({ error: 'Compliance record not found.' }, { status: 404 });
    }

    if (ctx.role !== 'TAFM_ADMIN' && existing.organisation_id !== ctx.organisationId) {
      return NextResponse.json({ error: 'Forbidden: cross-tenant access denied.' }, { status: 403 });
    }

    const mergedCert = parsed.data.certificateNumber ?? existing.certificate_number;
    const mergedPerson = parsed.data.competentPerson ?? existing.competent_person;
    const mergedDate = parsed.data.inspectionDate ?? existing.inspection_date;
    const fromStage = existing.lifecycle_stage as ComplianceLifecycleStage;
    const toStage = parsed.data.toStage ?? fromStage;

    if (parsed.data.toStage) {
      const check = validateComplianceTransition({
        fromStage,
        toStage,
        role: ctx.role,
        isAiActor: false,
        evidence: {
          certificateNumber: mergedCert,
          competentPerson: mergedPerson,
          inspectionDate: mergedDate,
        },
      });
      if (!check.allowed) {
        return NextResponse.json({ error: check.reason }, { status: 400 });
      }
    }

    const reqObj = Array.isArray(existing.requirement) ? existing.requirement[0] : existing.requirement;
    const applicable = reqObj?.applicability_status !== 'NOT_APPLICABLE';

    const radarStatus = evaluateComplianceRadarStatus({
      applicable,
      lifecycleStage: toStage,
      dueDate: existing.due_date,
      expiryDate: parsed.data.expiryDate ?? existing.expiry_date,
      reminderDaysBefore: reqObj?.reminder_days_before ?? 30,
      openRemedialsCount: parsed.data.remedialAction ? 1 : 0,
    });

    const updates: Record<string, unknown> = {
      lifecycle_stage: toStage,
      radar_status: radarStatus,
      updated_at: new Date().toISOString(),
    };
    if (parsed.data.inspectionDate) updates.inspection_date = parsed.data.inspectionDate;
    if (parsed.data.expiryDate) updates.expiry_date = parsed.data.expiryDate;
    if (parsed.data.competentPerson) updates.competent_person = parsed.data.competentPerson;
    if (parsed.data.competentOrganisation) updates.competent_organisation = parsed.data.competentOrganisation;
    if (parsed.data.certificateNumber) updates.certificate_number = parsed.data.certificateNumber;
    if (parsed.data.findings !== undefined) updates.findings = parsed.data.findings;
    if (parsed.data.defectsCount !== undefined) updates.defects_count = parsed.data.defectsCount;
    if (toStage === 'VERIFIED') {
      updates.verified_by_id = ctx.userId;
      updates.verified_at = new Date().toISOString();
    }

    await sb.from('compliance_inspections').update(updates).eq('id', id);

    if (parsed.data.remedialAction) {
      await sb.from('compliance_remedial_actions').insert({
        organisation_id: existing.organisation_id,
        inspection_id: id,
        title: parsed.data.remedialAction.title,
        severity: parsed.data.remedialAction.severity,
        due_date: parsed.data.remedialAction.dueDate,
      });
    }

    await sb.from('compliance_audit_events').insert({
      organisation_id: existing.organisation_id,
      inspection_id: id,
      actor_id: ctx.userId,
      actor_name: ctx.fullName,
      action: parsed.data.toStage ? `STAGE_${toStage}` : 'EVIDENCE_UPDATED',
      from_stage: fromStage,
      to_stage: toStage,
      note: parsed.data.note || `Updated compliance record (${toStage}).`,
    });

    await recordAuditLog({
      organisationId: existing.organisation_id,
      actorId: ctx.userId,
      action: `COMPLIANCE_${toStage}`,
      entityType: 'COMPLIANCE_INSPECTION',
      entityId: id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true, radarStatus, lifecycleStage: toStage });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
