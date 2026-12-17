import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const DEFAULT_SETTINGS = {
  dashboard_preferences: {
    period: '30D',
    visibleKpis: [
      'health',
      'properties',
      'openJobs',
      'critical',
      'sla',
      'compliance',
      'ppm',
      'approvals',
      'spend',
      'renewals',
    ],
  },
  notification_settings: {
    p1Alerts: true,
    complianceReminders: true,
    quoteApprovals: true,
    weeklyDigest: true,
  },
  reporting_recipients: [] as string[],
};

const PatchSettingsSchema = z.object({
  dashboardPreferences: z
    .object({
      period: z.enum(['30D', '90D', 'YTD']),
      visibleKpis: z.array(z.string()).min(1),
    })
    .optional(),
  notificationSettings: z
    .object({
      p1Alerts: z.boolean(),
      complianceReminders: z.boolean(),
      quoteApprovals: z.boolean(),
      weeklyDigest: z.boolean(),
    })
    .optional(),
  reportingRecipients: z.array(z.string().email()).optional(),
});

export async function GET() {
  const auth = await requireApiAuth('sites:view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.ctx.isDemo) {
    return NextResponse.json({
      source: 'DEMONSTRATION',
      settings: DEFAULT_SETTINGS,
      canEdit: auth.ctx.role === 'CLIENT_ADMIN' || auth.ctx.role === 'TAFM_ADMIN',
    });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({
      source: 'DEFAULT',
      settings: DEFAULT_SETTINGS,
      canEdit: auth.ctx.role === 'CLIENT_ADMIN' || auth.ctx.role === 'TAFM_ADMIN',
    });
  }

  const { data } = await sb
    .from('client_portal_settings')
    .select('*')
    .eq('organisation_id', auth.ctx.organisationId)
    .single();

  return NextResponse.json({
    source: 'SUPABASE_PRODUCTION',
    settings: data ?? DEFAULT_SETTINGS,
    canEdit: auth.ctx.role === 'CLIENT_ADMIN' || auth.ctx.role === 'TAFM_ADMIN',
  });
}

export async function PATCH(req: Request) {
  const auth = await requireApiAuth('users:manage_org');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.ctx.isDemo) {
    return NextResponse.json({ ok: true, persisted: 'DEMO_LOCAL' });
  }

  try {
    const body = await req.json();
    const parsed = PatchSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid settings payload.' }, { status: 400 });
    }

    const sb = getServiceSupabaseClient();
    if (!sb) {
      return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
    }

    const upsertRow: Record<string, unknown> = {
      organisation_id: auth.ctx.organisationId,
      updated_by_id: auth.ctx.userId,
      updated_at: new Date().toISOString(),
    };
    if (parsed.data.dashboardPreferences) {
      upsertRow.dashboard_preferences = parsed.data.dashboardPreferences;
    }
    if (parsed.data.notificationSettings) {
      upsertRow.notification_settings = parsed.data.notificationSettings;
    }
    if (parsed.data.reportingRecipients) {
      upsertRow.reporting_recipients = parsed.data.reportingRecipients;
    }

    const { error } = await sb.from('client_portal_settings').upsert(upsertRow);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await recordAuditLog({
      organisationId: auth.ctx.organisationId,
      actorId: auth.ctx.userId,
      action: 'PORTAL_SETTINGS_UPDATED',
      entityType: 'CLIENT_PORTAL_SETTINGS',
      entityId: auth.ctx.organisationId,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
