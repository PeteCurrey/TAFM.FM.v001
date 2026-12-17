import type { AuthContext } from '../security/rbac';

export interface PredictiveSignal {
  assetTag: string;
  assetName: string;
  siteName: string;
  signalType:
    | 'REPEATED_FAILURE'
    | 'AGEING_CONDITION'
    | 'APPROACHING_REPLACEMENT'
    | 'HIGH_MAINTENANCE_SPEND';
  classification: 'STATISTICAL_PREDICTION' | 'VERIFIED_FACT';
  rationale: string;
}

export function filterRecordsForContext<
  T extends { organisationId: string; siteId?: string | null }
>(ctx: AuthContext, rows: T[]): T[] {
  if (!ctx.isActive) return [];
  return rows.filter((r) => {
    if (ctx.role !== 'TAFM_ADMIN' && r.organisationId !== ctx.organisationId) {
      return false;
    }
    if (r.siteId && ctx.scopedSiteIds && ctx.scopedSiteIds.length > 0) {
      return ctx.scopedSiteIds.includes(r.siteId);
    }
    return true;
  });
}

export function analyzePredictiveMaintenance(params: {
  assets: Array<{
    assetTag: string;
    name: string;
    siteName: string;
    condition: string;
    replacementYear: number;
    replacementCostGbp?: number;
    annualMaintenanceSpendGbp?: number;
  }>;
  workOrders: Array<{
    assetTag?: string;
  }>;
}): PredictiveSignal[] {
  const signals: PredictiveSignal[] = [];

  for (const a of params.assets) {
    const relatedWos = params.workOrders.filter((w) => w.assetTag === a.assetTag);
    if (relatedWos.length >= 2) {
      signals.push({
        assetTag: a.assetTag,
        assetName: a.name,
        siteName: a.siteName,
        signalType: 'REPEATED_FAILURE',
        classification: 'STATISTICAL_PREDICTION',
        rationale: `${relatedWos.length} work orders linked to ${a.assetTag} indicate elevated failure recurrence risk.`,
      });
    }

    if (a.condition.startsWith('C') || a.condition.startsWith('D')) {
      signals.push({
        assetTag: a.assetTag,
        assetName: a.name,
        siteName: a.siteName,
        signalType: 'AGEING_CONDITION',
        classification: 'VERIFIED_FACT',
        rationale: `Physical condition recorded as "${a.condition}".`,
      });
    }

    if (a.replacementYear <= 2029) {
      signals.push({
        assetTag: a.assetTag,
        assetName: a.name,
        siteName: a.siteName,
        signalType: 'APPROACHING_REPLACEMENT',
        classification: 'STATISTICAL_PREDICTION',
        rationale: `Scheduled lifecycle replacement year is ${a.replacementYear}; CapEx planning advised.`,
      });
    }

    if (
      a.annualMaintenanceSpendGbp &&
      a.replacementCostGbp &&
      a.replacementCostGbp > 0 &&
      a.annualMaintenanceSpendGbp / a.replacementCostGbp >= 0.1
    ) {
      signals.push({
        assetTag: a.assetTag,
        assetName: a.name,
        siteName: a.siteName,
        signalType: 'HIGH_MAINTENANCE_SPEND',
        classification: 'STATISTICAL_PREDICTION',
        rationale: `Annual maintenance spend exceeds 10% of replacement CapEx (£${a.annualMaintenanceSpendGbp.toLocaleString('en-GB')} vs £${a.replacementCostGbp.toLocaleString('en-GB')}).`,
      });
    }
  }

  return signals;
}
