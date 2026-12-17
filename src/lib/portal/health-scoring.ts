import type {
  PortalAsset,
  PortalComplianceItem,
  PortalSite,
  PortalWorkOrder,
  TelemetryStream,
} from '@/data/tafm-portal-data';

export interface HealthCriterion {
  label: string;
  weightPct: number;
  score: number;
  metricSummary: string;
  rationale: string;
}

export interface SiteHealthAssessment {
  overallScore: number;
  grade: 'A' | 'B' | 'C' | 'D';
  criteria: HealthCriterion[];
}

export function computeSiteHealthAssessment(
  site: PortalSite,
  workOrders: PortalWorkOrder[],
  compliance: PortalComplianceItem[],
  assets: PortalAsset[],
  telemetry: TelemetryStream[]
): SiteHealthAssessment {
  const siteCompliance = compliance.filter((c) => c.siteId === site.id);
  const siteWos = workOrders.filter((w) => w.siteId === site.id && w.status !== 'COMPLETED');
  const siteAssets = assets.filter((a) => a.siteId === site.id);
  const siteTelemetry = telemetry.filter((t) => t.siteId === site.id);

  // 1. Statutory Compliance (40%)
  let complianceScore = 100;
  let complianceSummary = 'No overdue statutory records';
  if (siteCompliance.length > 0) {
    const overdue = siteCompliance.filter((c) => c.status === 'OVERDUE').length;
    const dueSoon = siteCompliance.filter((c) => c.status === 'DUE_SOON').length;
    complianceScore = Math.max(0, 100 - overdue * 30 - dueSoon * 10);
    complianceSummary = `${siteCompliance.length - overdue - dueSoon}/${siteCompliance.length} compliant (${overdue} overdue, ${dueSoon} due soon)`;
  }

  // 2. Reactive Backlog & SLA Risk (25%)
  const p1 = siteWos.filter((w) => w.priority === 'P1_EMERGENCY').length;
  const p2 = siteWos.filter((w) => w.priority === 'P2_URGENT').length;
  const other = siteWos.length - p1 - p2;
  const reactiveScore = Math.max(0, 100 - p1 * 35 - p2 * 15 - other * 5);
  const reactiveSummary =
    siteWos.length === 0
      ? '0 open reactive jobs'
      : `${siteWos.length} open (${p1} P1, ${p2} P2)`;

  // 3. Asset Condition & Criticality (25%)
  let assetScore = 95;
  let assetSummary = 'No registered plant defects';
  if (siteAssets.length > 0) {
    const points = siteAssets.reduce((acc, a) => {
      const base = a.condition.startsWith('A')
        ? 100
        : a.condition.startsWith('B')
        ? 85
        : a.condition.startsWith('C')
        ? 60
        : 30;
      const penalty = a.criticality === 'CRITICAL' && !a.condition.startsWith('A') ? 10 : 0;
      return acc + Math.max(0, base - penalty);
    }, 0);
    assetScore = Math.round(points / siteAssets.length);
    const ageing = siteAssets.filter((a) => a.condition.startsWith('C') || a.condition.startsWith('D')).length;
    assetSummary = `${siteAssets.length} registered assets (${ageing} ageing/critical)`;
  }

  // 4. Telemetry & Monitoring Coverage (10%)
  let telemetryScore = 50;
  let telemetrySummary = 'No live BMS streams connected';
  if (siteTelemetry.length > 0) {
    const connected = siteTelemetry.filter((t) => t.connectionStatus === 'CONNECTED').length;
    const simulated = siteTelemetry.filter((t) => t.connectionStatus === 'SIMULATED').length;
    const stale = siteTelemetry.filter((t) => t.connectionStatus === 'STALE').length;
    if (connected > 0) {
      telemetryScore = 100;
      telemetrySummary = `${connected} live connected stream(s)`;
    } else if (simulated > 0) {
      telemetryScore = 75;
      telemetrySummary = `${simulated} sandbox simulated stream(s)`;
    } else if (stale > 0) {
      telemetryScore = 45;
      telemetrySummary = `${stale} stale stream(s) requiring check`;
    } else {
      telemetryScore = 25;
      telemetrySummary = 'BMS integration unavailable';
    }
  }

  const overallScore = Math.round(
    complianceScore * 0.4 +
      reactiveScore * 0.25 +
      assetScore * 0.25 +
      telemetryScore * 0.1
  );

  const grade: 'A' | 'B' | 'C' | 'D' =
    overallScore >= 90 ? 'A' : overallScore >= 78 ? 'B' : overallScore >= 65 ? 'C' : 'D';

  return {
    overallScore,
    grade,
    criteria: [
      {
        label: 'Statutory Compliance',
        weightPct: 40,
        score: complianceScore,
        metricSummary: complianceSummary,
        rationale: 'Weighted highest to reflect legal & insurer audit readiness (EICR, Gas Safe, L8, F-Gas, Fire).',
      },
      {
        label: 'Reactive Backlog & P1/P2 Risk',
        weightPct: 25,
        score: reactiveScore,
        metricSummary: reactiveSummary,
        rationale: 'Penalises active P1 Emergency and P2 Urgent faults impacting building resilience.',
      },
      {
        label: 'Asset Condition & Criticality',
        weightPct: 25,
        score: assetScore,
        metricSummary: assetSummary,
        rationale: 'Derived from physical condition grades (A–D) weighted against plant criticality.',
      },
      {
        label: 'Telemetry & BMS Coverage',
        weightPct: 10,
        score: telemetryScore,
        metricSummary: telemetrySummary,
        rationale: 'Reflects verified live or sandbox sensor availability; unavailable feeds are never inflated.',
      },
    ],
  };
}
