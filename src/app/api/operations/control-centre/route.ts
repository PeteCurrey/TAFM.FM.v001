import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { evaluateSlaStatus } from '@/server/operations/sla-engine';

export async function GET() {
  const auth = await requireApiAuth('platform:admin', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  const today = new Date().toISOString().slice(0, 10);

  const [woRes, slaRes, ppmRes, engRes] = await Promise.all([
    sb
      .from('work_orders')
      .select('id, wo_number, title, trade, priority, status, assigned_engineer_id, assigned_supplier_id, site_id, created_at, site:sites(name, region)')
      .order('created_at', { ascending: false })
      .limit(200),
    sb.from('work_order_sla_tracking').select('*'),
    sb
      .from('ppm_schedules')
      .select('*, site:sites(name, region)')
      .eq('is_active', true)
      .order('next_due_date', { ascending: true }),
    sb.from('engineer_profiles').select('*'),
  ]);

  const workOrders = woRes.data ?? [];
  const slas = slaRes.data ?? [];
  const ppmSchedules = ppmRes.data ?? [];
  const engineers = engRes.data ?? [];

  const slaMap = new Map(slas.map((s) => [s.work_order_id, s]));

  const awaitingAllocation = workOrders.filter((w) =>
    ['REPORTED', 'TRIAGED', 'APPROVED', 'LOGGED'].includes(w.status) && !w.assigned_engineer_id
  );
  const criticalIncidents = workOrders.filter(
    (w) => w.priority === 'P1_EMERGENCY' && !['CLOSED', 'CANCELLED', 'VERIFIED'].includes(w.status)
  );
  const awaitingVerification = workOrders.filter((w) => w.status === 'COMPLETED');
  const engineersWorking = engineers.filter((e) => e.availability_status === 'ON_JOB');
  const overduePpm = ppmSchedules.filter((p) => p.next_due_date < today);

  const slaRisks = workOrders
    .filter((w) => !['CLOSED', 'CANCELLED', 'VERIFIED', 'COMPLETED'].includes(w.status))
    .map((w) => {
      const sla = slaMap.get(w.id);
      if (!sla) return null;
      const evalRes = evaluateSlaStatus({
        resolutionDueAt: new Date(sla.resolution_due_at),
        totalPausedMinutes: sla.total_paused_minutes ?? 0,
        pausedAt: sla.paused_at ? new Date(sla.paused_at) : null,
        resolvedAt: sla.resolved_at ? new Date(sla.resolved_at) : null,
      });
      if (evalRes.breachStatus === 'AT_RISK' || evalRes.breachStatus === 'BREACHED') {
        return { workOrderId: w.id, woNumber: w.wo_number, title: w.title, ...evalRes };
      }
      return null;
    })
    .filter(Boolean);

  const regionalWorkload: Record<string, number> = {};
  for (const w of workOrders) {
    if (['CLOSED', 'CANCELLED'].includes(w.status)) continue;
    const siteObj = Array.isArray(w.site) ? w.site[0] : w.site;
    const region = siteObj?.region || 'Unassigned Region';
    regionalWorkload[region] = (regionalWorkload[region] ?? 0) + 1;
  }

  return NextResponse.json({
    summary: {
      awaitingAllocationCount: awaitingAllocation.length,
      engineersWorkingCount: engineersWorking.length,
      criticalIncidentsCount: criticalIncidents.length,
      slaRisksCount: slaRisks.length,
      overduePpmCount: overduePpm.length,
      awaitingVerificationCount: awaitingVerification.length,
    },
    awaitingAllocation,
    criticalIncidents,
    slaRisks,
    overduePpm,
    awaitingVerification,
    engineers,
    regionalWorkload,
    ppmSchedules,
  });
}
