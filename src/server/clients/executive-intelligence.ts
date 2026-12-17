export type ReportingPeriod = '30D' | '90D' | 'YTD';

export type ExecutiveReportType =
  | 'ESTATE_PERFORMANCE'
  | 'SLA'
  | 'COMPLIANCE'
  | 'PPM'
  | 'MAINTENANCE_EXPENDITURE'
  | 'SUPPLIER_PERFORMANCE'
  | 'ASSET_CONDITION';

export type ReportingCadence = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY';

export interface ExecutiveKpiSummary {
  reportingPeriod: ReportingPeriod;
  reportingPeriodLabel: string;
  portfolioHealthScore: number;
  portfolioHealthGrade: 'A' | 'B' | 'C' | 'D';
  totalProperties: number;
  openWorkOrders: number;
  criticalIncidents: number;
  slaPerformancePct: number;
  compliancePositionPct: number;
  ppmCompletionPct: number;
  outstandingApprovalsCount: number;
  outstandingApprovalsGbp: number;
  maintenanceExpenditureGbp: number;
  upcomingRenewalsCount: number;
}

export function getReportingPeriodLabel(period: ReportingPeriod): string {
  if (period === '30D') return 'Rolling 30 Days';
  if (period === '90D') return 'Current Quarter (90 Days)';
  return 'Financial Year to Date (YTD)';
}

export function computeExecutiveKpis(params: {
  period: ReportingPeriod;
  sites: Array<{
    complianceScore: number;
    slaAdherence: number;
    ytdReactiveSpendGbp: number;
    ytdCapexSpendGbp: number;
  }>;
  workOrders: Array<{
    priority: string;
    status: string;
  }>;
  complianceItems: Array<{
    status: string;
  }>;
  ppmTasks?: Array<{
    status: string;
  }>;
  quotes: Array<{
    status: string;
    amountGbp: number;
  }>;
}): ExecutiveKpiSummary {
  const totalProperties = params.sites.length;
  const openWos = params.workOrders.filter(
    (w) => !['COMPLETED', 'VERIFIED', 'CLOSED', 'CANCELLED'].includes(w.status)
  );
  const criticalIncidents = openWos.filter((w) => w.priority === 'P1_EMERGENCY').length;

  const compliancePositionPct =
    params.complianceItems.length > 0
      ? Math.round(
          (params.complianceItems.filter((c) => c.status === 'COMPLIANT').length /
            params.complianceItems.length) *
            100
        )
      : totalProperties > 0
      ? Math.round(
          params.sites.reduce((a, s) => a + s.complianceScore, 0) / totalProperties
        )
      : 100;

  const slaPerformancePct =
    totalProperties > 0
      ? Number(
          (
            params.sites.reduce((a, s) => a + s.slaAdherence, 0) / totalProperties
          ).toFixed(1)
        )
      : 100;

  const ppmList = params.ppmTasks ?? [];
  const ppmCompletionPct =
    ppmList.length > 0
      ? Math.round(
          (ppmList.filter((p) => p.status === 'Completed' || p.status === 'Scheduled').length /
            ppmList.length) *
            100
        )
      : 100;

  const pendingQuotes = params.quotes.filter((q) =>
    ['PENDING_APPROVAL', 'SUBMITTED', 'CLIENT_REVIEW', 'QUERIED'].includes(q.status)
  );
  const outstandingApprovalsCount = pendingQuotes.length;
  const outstandingApprovalsGbp = Number(
    pendingQuotes.reduce((a, q) => a + (q.amountGbp || 0), 0).toFixed(2)
  );

  // Scale YTD spend cleanly when 30D or 90D is selected only if no period-specific ledger exists;
  // here we sum site maintenance expenditure directly from validated site records
  const totalYtdSpend = params.sites.reduce(
    (a, s) => a + (s.ytdReactiveSpendGbp || 0) + (s.ytdCapexSpendGbp || 0),
    0
  );
  const maintenanceExpenditureGbp = Number(totalYtdSpend.toFixed(2));

  const upcomingRenewalsCount = params.complianceItems.filter(
    (c) => c.status === 'DUE_SOON' || c.status === 'OVERDUE'
  ).length;

  const portfolioHealthScore =
    totalProperties > 0
      ? Math.round(
          compliancePositionPct * 0.45 +
            slaPerformancePct * 0.35 +
            Math.max(0, 100 - criticalIncidents * 20) * 0.2
        )
      : 100;

  const portfolioHealthGrade: 'A' | 'B' | 'C' | 'D' =
    portfolioHealthScore >= 90
      ? 'A'
      : portfolioHealthScore >= 78
      ? 'B'
      : portfolioHealthScore >= 65
      ? 'C'
      : 'D';

  return {
    reportingPeriod: params.period,
    reportingPeriodLabel: getReportingPeriodLabel(params.period),
    portfolioHealthScore,
    portfolioHealthGrade,
    totalProperties,
    openWorkOrders: openWos.length,
    criticalIncidents,
    slaPerformancePct,
    compliancePositionPct,
    ppmCompletionPct,
    outstandingApprovalsCount,
    outstandingApprovalsGbp,
    maintenanceExpenditureGbp,
    upcomingRenewalsCount,
  };
}

export function buildExecutiveCsvReport(params: {
  reportType: ExecutiveReportType;
  cadence: ReportingCadence;
  orgName: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}): string {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const metaLines = [
    `TAFM Executive Report,${escapeCell(params.reportType)}`,
    `Organisation,${escapeCell(params.orgName)}`,
    `Cadence,${escapeCell(params.cadence)}`,
    `Generated At,${escapeCell(new Date().toISOString())}`,
    '',
  ];

  const headerLine = params.headers.map(escapeCell).join(',');
  const dataLines = params.rows.map((r) => r.map(escapeCell).join(','));

  return [...metaLines, headerLine, ...dataLines].join('\n');
}
