import type { PlatformRole } from '@/server/security/rbac';

export type QuoteStage =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'CLIENT_REVIEW'
  | 'QUERIED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CONVERTED';

const ALLOWED_QUOTE_TRANSITIONS: Record<QuoteStage, QuoteStage[]> = {
  DRAFT: ['SUBMITTED'],
  SUBMITTED: ['CLIENT_REVIEW', 'APPROVED', 'QUERIED', 'REJECTED'],
  CLIENT_REVIEW: ['APPROVED', 'QUERIED', 'REJECTED'],
  QUERIED: ['SUBMITTED', 'CLIENT_REVIEW', 'APPROVED', 'REJECTED'],
  APPROVED: ['CONVERTED'],
  REJECTED: [],
  CONVERTED: [],
};

export function validateQuoteTransition(
  fromStage: QuoteStage,
  toStage: QuoteStage
): { allowed: true } | { allowed: false; reason: string } {
  const next = ALLOWED_QUOTE_TRANSITIONS[fromStage] ?? [];
  if (!next.includes(toStage)) {
    return {
      allowed: false,
      reason: `Invalid quote transition from ${fromStage} to ${toStage}.`,
    };
  }
  return { allowed: true };
}

export interface QuoteCostInput {
  labourCostGbp: number;
  materialCostGbp: number;
  subcontractorCostGbp: number;
  marginPct: number;
  vatRatePct?: number;
}

export interface QuoteCostBreakdown {
  baseCostGbp: number;
  marginAmountGbp: number;
  netAmountGbp: number;
  vatAmountGbp: number;
  grossAmountGbp: number;
}

export function calculateQuoteTotals(input: QuoteCostInput): QuoteCostBreakdown {
  const base = Math.max(0, input.labourCostGbp) +
    Math.max(0, input.materialCostGbp) +
    Math.max(0, input.subcontractorCostGbp);
  const marginAmountGbp = Number((base * (Math.max(0, input.marginPct) / 100)).toFixed(2));
  const netAmountGbp = Number((base + marginAmountGbp).toFixed(2));
  const vatRate = input.vatRatePct ?? 20;
  const vatAmountGbp = Number((netAmountGbp * (vatRate / 100)).toFixed(2));
  const grossAmountGbp = Number((netAmountGbp + vatAmountGbp).toFixed(2));

  return {
    baseCostGbp: Number(base.toFixed(2)),
    marginAmountGbp,
    netAmountGbp,
    vatAmountGbp,
    grossAmountGbp,
  };
}

export function checkApprovalAuthority(params: {
  role: PlatformRole;
  amountGbp: number;
  configuredLimitGbp?: number | null;
}): { authorised: true; authorityLabel: string } | { authorised: false; reason: string } {
  if (params.role === 'TAFM_ADMIN') {
    return { authorised: true, authorityLabel: 'TAFM Global Commercial Authority' };
  }
  if (params.role !== 'CLIENT_ADMIN') {
    return {
      authorised: false,
      reason: `Role ${params.role} does not hold commercial approval authority.`,
    };
  }
  const limit = params.configuredLimitGbp ?? 10000;
  if (params.amountGbp > limit) {
    return {
      authorised: false,
      reason: `Amount £${params.amountGbp.toLocaleString('en-GB')} exceeds configured approval threshold of £${limit.toLocaleString('en-GB')}.`,
    };
  }
  return {
    authorised: true,
    authorityLabel: `Client Admin Authority (≤ £${limit.toLocaleString('en-GB')})`,
  };
}

export interface FinancialSourceRecords {
  contracts: Array<{ annualValueGbp: number; budgetGbp: number }>;
  workOrders: Array<{
    siteId: string;
    priority: string;
    labourCostGbp: number;
    materialCostGbp: number;
  }>;
  purchaseOrders: Array<{ siteId?: string | null; committedGbp: number }>;
  invoices: Array<{
    siteId?: string | null;
    supplierOrgId?: string | null;
    netGbp: number;
    paymentStatus: string;
  }>;
  quotes: Array<{ status: string; netAmountGbp: number }>;
  sites: Array<{ id: string; name: string; floorAreaSqFt: number }>;
}

export interface FinancialIntelligenceReport {
  contractRevenueGbp: number;
  operatingExpenditureGbp: number;
  reactiveCostsGbp: number;
  ppmCostsGbp: number;
  supplierExpenditureGbp: number;
  committedPoGbp: number;
  outstandingQuotationsGbp: number;
  totalBudgetGbp: number;
  budgetVarianceGbp: number;
  contractProfitabilityGbp: number;
  costBySite: Array<{
    siteId: string;
    siteName: string;
    totalSpendGbp: number;
    floorAreaSqFt: number;
    costPerSqFtGbp: number | null;
  }>;
}

export function computeFinancialIntelligence(
  src: FinancialSourceRecords
): FinancialIntelligenceReport {
  const contractRevenueGbp = Number(
    src.contracts.reduce((acc, c) => acc + c.annualValueGbp, 0).toFixed(2)
  );
  const totalBudgetGbp = Number(
    src.contracts.reduce((acc, c) => acc + c.budgetGbp, 0).toFixed(2)
  );

  let reactiveCostsGbp = 0;
  let ppmCostsGbp = 0;
  const spendBySiteMap = new Map<string, number>();

  for (const wo of src.workOrders) {
    const cost = (wo.labourCostGbp || 0) + (wo.materialCostGbp || 0);
    if (wo.priority === 'P4_PLANNED') {
      ppmCostsGbp += cost;
    } else {
      reactiveCostsGbp += cost;
    }
    spendBySiteMap.set(wo.siteId, (spendBySiteMap.get(wo.siteId) ?? 0) + cost);
  }

  const supplierExpenditureGbp = Number(
    src.invoices.reduce((acc, inv) => acc + (inv.netGbp || 0), 0).toFixed(2)
  );

  for (const inv of src.invoices) {
    if (inv.siteId) {
      spendBySiteMap.set(inv.siteId, (spendBySiteMap.get(inv.siteId) ?? 0) + (inv.netGbp || 0));
    }
  }

  const committedPoGbp = Number(
    src.purchaseOrders.reduce((acc, po) => acc + (po.committedGbp || 0), 0).toFixed(2)
  );

  const outstandingQuotationsGbp = Number(
    src.quotes
      .filter((q) => ['SUBMITTED', 'CLIENT_REVIEW', 'QUERIED', 'PENDING_APPROVAL'].includes(q.status))
      .reduce((acc, q) => acc + (q.netAmountGbp || 0), 0)
      .toFixed(2)
  );

  const operatingExpenditureGbp = Number(
    (reactiveCostsGbp + ppmCostsGbp + supplierExpenditureGbp).toFixed(2)
  );

  const budgetVarianceGbp = Number((totalBudgetGbp - operatingExpenditureGbp).toFixed(2));
  const contractProfitabilityGbp = Number(
    (contractRevenueGbp - operatingExpenditureGbp).toFixed(2)
  );

  const costBySite = src.sites.map((s) => {
    const totalSpendGbp = Number((spendBySiteMap.get(s.id) ?? 0).toFixed(2));
    const costPerSqFtGbp =
      s.floorAreaSqFt > 0 ? Number((totalSpendGbp / s.floorAreaSqFt).toFixed(2)) : null;
    return {
      siteId: s.id,
      siteName: s.name,
      totalSpendGbp,
      floorAreaSqFt: s.floorAreaSqFt,
      costPerSqFtGbp,
    };
  });

  return {
    contractRevenueGbp,
    operatingExpenditureGbp,
    reactiveCostsGbp: Number(reactiveCostsGbp.toFixed(2)),
    ppmCostsGbp: Number(ppmCostsGbp.toFixed(2)),
    supplierExpenditureGbp,
    committedPoGbp,
    outstandingQuotationsGbp,
    totalBudgetGbp,
    budgetVarianceGbp,
    contractProfitabilityGbp,
    costBySite,
  };
}
