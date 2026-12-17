import { hasPermission, type AuthContext } from '../security/rbac';
import { getServiceSupabaseClient } from '../db/supabase';
import {
  INITIAL_ASSETS,
  INITIAL_COMPLIANCE_ITEMS,
  INITIAL_PORTAL_SITES,
  INITIAL_QUOTES,
  INITIAL_WORK_ORDERS,
} from '../../data/tafm-portal-data';
import {
  analyzePredictiveMaintenance,
  filterRecordsForContext,
  type PredictiveSignal,
} from './predictive-engine';

export { analyzePredictiveMaintenance, filterRecordsForContext, type PredictiveSignal };

export interface AuthorisedCitation {
  type: 'SITE' | 'WORK_ORDER' | 'COMPLIANCE' | 'ASSET' | 'QUOTE';
  ref: string;
  label: string;
  href: string;
}

export interface AuthorisedPortfolioContext {
  organisationId: string;
  organisationName: string;
  canViewCommercial: boolean;
  sites: Array<{ id: string; siteCode: string; name: string; city: string; status: string }>;
  workOrders: Array<{
    id: string;
    number: string;
    siteId: string;
    siteName: string;
    title: string;
    priority: string;
    status: string;
    slaRemaining: string;
    assetTag?: string;
    totalCostGbp?: number;
  }>;
  compliance: Array<{
    id: string;
    siteId: string;
    siteName: string;
    title: string;
    status: string;
    nextDueAt: string;
    certificateRef: string;
  }>;
  assets: Array<{
    id: string;
    assetTag: string;
    siteId: string;
    siteName: string;
    name: string;
    condition: string;
    replacementYear: number;
    replacementCostGbp?: number;
    annualMaintenanceSpendGbp?: number;
  }>;
  quotes: Array<{
    id: string;
    quoteNumber: string;
    siteName: string;
    title: string;
    status: string;
    amountGbp?: number;
  }>;
  predictiveSignals: PredictiveSignal[];
}

export async function retrieveAuthorisedPortfolioContext(
  ctx: AuthContext
): Promise<AuthorisedPortfolioContext> {
  const canViewCommercial =
    hasPermission(ctx, 'contracts:view') || hasPermission(ctx, 'quotes:view');

  if (ctx.isDemo) {
    const sites = INITIAL_PORTAL_SITES.map((s) => ({
      id: s.id,
      siteCode: s.siteCode,
      name: s.name,
      city: s.city,
      status: s.status,
    }));
    const workOrders = INITIAL_WORK_ORDERS.map((w) => ({
      id: w.id,
      number: w.number,
      siteId: w.siteId,
      siteName: w.siteName,
      title: w.title,
      priority: w.priority,
      status: w.status,
      slaRemaining: w.slaRemaining,
      assetTag: w.assetTag,
    }));
    const compliance = INITIAL_COMPLIANCE_ITEMS.map((c) => ({
      id: c.id,
      siteId: c.siteId,
      siteName: c.siteName,
      title: c.title,
      status: c.status,
      nextDueAt: c.nextDueAt,
      certificateRef: c.certificateRef,
    }));
    const assets = INITIAL_ASSETS.map((a) => ({
      id: a.id,
      assetTag: a.assetTag,
      siteId: a.siteId,
      siteName: a.siteName,
      name: a.name,
      condition: a.condition,
      replacementYear: a.replacementYear,
      replacementCostGbp: canViewCommercial ? a.replacementCostGbp : undefined,
      annualMaintenanceSpendGbp: canViewCommercial ? a.annualMaintenanceSpendGbp : undefined,
    }));
    const quotes = canViewCommercial
      ? INITIAL_QUOTES.map((q) => ({
          id: q.id,
          quoteNumber: q.quoteNumber,
          siteName: q.siteName,
          title: q.title,
          status: q.status,
          amountGbp: q.amountGbp,
        }))
      : [];

    return {
      organisationId: ctx.organisationId,
      organisationName: ctx.organisationName,
      canViewCommercial,
      sites,
      workOrders,
      compliance,
      assets,
      quotes,
      predictiveSignals: analyzePredictiveMaintenance({ assets, workOrders }),
    };
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return {
      organisationId: ctx.organisationId,
      organisationName: ctx.organisationName,
      canViewCommercial,
      sites: [],
      workOrders: [],
      compliance: [],
      assets: [],
      quotes: [],
      predictiveSignals: [],
    };
  }

  let siteQ = sb.from('sites').select('id, site_code, name, city, health_status').eq('organisation_id', ctx.organisationId);
  if (ctx.scopedSiteIds && ctx.scopedSiteIds.length > 0) {
    siteQ = siteQ.in('id', ctx.scopedSiteIds);
  }

  const [siteRes, woRes, cmpRes, astRes, qtRes] = await Promise.all([
    siteQ,
    sb
      .from('work_orders')
      .select('id, wo_number, site_id, title, priority, status, sla_due_at, labour_cost_gbp, material_cost_gbp, site:sites(name)')
      .eq('organisation_id', ctx.organisationId)
      .limit(100),
    sb
      .from('compliance_records')
      .select('id, site_id, title, status, next_due_at, certificate_ref, site:sites(name)')
      .eq('organisation_id', ctx.organisationId),
    sb
      .from('assets')
      .select('id, asset_tag, site_id, name, condition_grade, replacement_year, replacement_cost_gbp, annual_maintenance_spend_gbp, site:sites(name)')
      .eq('organisation_id', ctx.organisationId),
    canViewCommercial
      ? sb
          .from('quotes')
          .select('id, quote_number, title, status, amount_gbp, site:sites(name)')
          .eq('organisation_id', ctx.organisationId)
      : Promise.resolve({ data: [] }),
  ]);

  const sites = (siteRes.data ?? []).map((s) => ({
    id: s.id,
    siteCode: s.site_code,
    name: s.name,
    city: s.city,
    status: s.health_status,
  }));

  const workOrders = (woRes.data ?? []).map((w) => {
    const siteObj = Array.isArray(w.site) ? w.site[0] : w.site;
    return {
      id: w.id,
      number: w.wo_number,
      siteId: w.site_id,
      siteName: siteObj?.name || 'Site',
      title: w.title,
      priority: w.priority,
      status: w.status,
      slaRemaining: w.sla_due_at ? `Due ${String(w.sla_due_at).slice(0, 10)}` : 'Active',
      assetTag: undefined as string | undefined,
      totalCostGbp: canViewCommercial
        ? Number(w.labour_cost_gbp ?? 0) + Number(w.material_cost_gbp ?? 0)
        : undefined,
    };
  });

  const compliance = (cmpRes.data ?? []).map((c) => {
    const siteObj = Array.isArray(c.site) ? c.site[0] : c.site;
    return {
      id: c.id,
      siteId: c.site_id,
      siteName: siteObj?.name || 'Site',
      title: c.title,
      status: c.status,
      nextDueAt: c.next_due_at,
      certificateRef: c.certificate_ref || 'PENDING',
    };
  });

  const assets = (astRes.data ?? []).map((a) => {
    const siteObj = Array.isArray(a.site) ? a.site[0] : a.site;
    return {
      id: a.id,
      assetTag: a.asset_tag,
      siteId: a.site_id,
      siteName: siteObj?.name || 'Site',
      name: a.name,
      condition: a.condition_grade || 'B',
      replacementYear: a.replacement_year ?? 2035,
      replacementCostGbp: canViewCommercial ? Number(a.replacement_cost_gbp ?? 0) : undefined,
      annualMaintenanceSpendGbp: canViewCommercial
        ? Number(a.annual_maintenance_spend_gbp ?? 0)
        : undefined,
    };
  });

  const quotes = (qtRes.data ?? []).map((q: { id: string; quote_number: string; title: string; status: string; amount_gbp: number; site?: { name?: string } | Array<{ name?: string }> }) => {
    const siteObj = Array.isArray(q.site) ? q.site[0] : q.site;
    return {
      id: q.id,
      quoteNumber: q.quote_number,
      siteName: siteObj?.name || 'Site',
      title: q.title,
      status: q.status,
      amountGbp: Number(q.amount_gbp ?? 0),
    };
  });

  return {
    organisationId: ctx.organisationId,
    organisationName: ctx.organisationName,
    canViewCommercial,
    sites,
    workOrders,
    compliance,
    assets,
    quotes,
    predictiveSignals: analyzePredictiveMaintenance({ assets, workOrders }),
  };
}
