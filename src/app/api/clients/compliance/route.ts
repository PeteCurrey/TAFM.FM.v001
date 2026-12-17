import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { evaluateComplianceRadarStatus } from '@/server/compliance/compliance-lifecycle';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const CreateRequirementSchema = z.object({
  siteId: z.string().uuid(),
  assetId: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(3),
  category: z.enum([
    'EICR',
    'GAS_SAFETY',
    'FIRE_RISK_ASSESSMENT',
    'FIRE_ALARM',
    'EMERGENCY_LIGHTING',
    'FIRE_EXTINGUISHERS',
    'SPRINKLER_SYSTEMS',
    'LEGIONELLA_ACOP_L8',
    'WATER_HYGIENE',
    'F_GAS',
    'LOLER',
    'ASBESTOS',
    'PRESSURE_SYSTEMS',
    'HVAC_INSPECTIONS',
    'ACCESS_EQUIPMENT',
    'CONTRACT_SPECIFIC',
  ]),
  legislationRef: z.string().trim().min(2),
  applicabilityStatus: z.enum(['APPLICABLE', 'NOT_APPLICABLE']).default('APPLICABLE'),
  applicabilityRationale: z.string().trim().min(3),
  renewalMonths: z.number().int().positive().default(12),
  reminderDaysBefore: z.number().int().nonnegative().default(30),
  dueDate: z.string(),
});

export async function GET() {
  const auth = await requireApiAuth('compliance:view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  if (ctx.isDemo) {
    return NextResponse.json({ source: 'DEMONSTRATION', inspections: [] });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  const { data, error } = await sb
    .from('compliance_inspections')
    .select(
      '*, requirement:compliance_requirements(*), site:sites(name, city, site_code), remedials:compliance_remedial_actions(*)'
    )
    .eq('organisation_id', ctx.organisationId)
    .order('due_date', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    source: 'SUPABASE_PRODUCTION',
    inspections: data ?? [],
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth('sites:manage', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const parsed = CreateRequirementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid compliance requirement payload.' }, { status: 400 });
    }

    const reqRef = `CMP-${parsed.data.category}-${Math.floor(1000 + Math.random() * 9000)}`;
    const { data: reqRow, error: reqErr } = await sb
      .from('compliance_requirements')
      .insert({
        organisation_id: ctx.organisationId,
        site_id: parsed.data.siteId,
        asset_id: parsed.data.assetId ?? null,
        requirement_ref: reqRef,
        title: parsed.data.title,
        category: parsed.data.category,
        legislation_ref: parsed.data.legislationRef,
        applicability_status: parsed.data.applicabilityStatus,
        applicability_rationale: parsed.data.applicabilityRationale,
        renewal_months: parsed.data.renewalMonths,
        reminder_days_before: parsed.data.reminderDaysBefore,
      })
      .select('id')
      .single();

    if (reqErr || !reqRow) {
      return NextResponse.json({ error: reqErr?.message || 'Failed to create requirement.' }, { status: 500 });
    }

    const radarStatus = evaluateComplianceRadarStatus({
      applicable: parsed.data.applicabilityStatus === 'APPLICABLE',
      lifecycleStage: 'REQUIREMENT_CREATED',
      dueDate: parsed.data.dueDate,
      reminderDaysBefore: parsed.data.reminderDaysBefore,
    });

    const { data: inspRow } = await sb
      .from('compliance_inspections')
      .insert({
        organisation_id: ctx.organisationId,
        requirement_id: reqRow.id,
        site_id: parsed.data.siteId,
        asset_id: parsed.data.assetId ?? null,
        lifecycle_stage: 'REQUIREMENT_CREATED',
        radar_status: radarStatus,
        due_date: parsed.data.dueDate,
      })
      .select('id')
      .single();

    if (inspRow) {
      await sb.from('compliance_audit_events').insert({
        organisation_id: ctx.organisationId,
        inspection_id: inspRow.id,
        actor_id: ctx.userId,
        actor_name: ctx.fullName,
        action: 'REQUIREMENT_CREATED',
        to_stage: 'REQUIREMENT_CREATED',
        note: `Configured ${parsed.data.category} (${parsed.data.applicabilityStatus}): ${parsed.data.applicabilityRationale}`,
      });
    }

    await recordAuditLog({
      organisationId: ctx.organisationId,
      actorId: ctx.userId,
      action: 'COMPLIANCE_REQUIREMENT_CREATED',
      entityType: 'COMPLIANCE_REQUIREMENT',
      entityId: reqRow.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true, requirementId: reqRow.id, inspectionId: inspRow?.id });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
