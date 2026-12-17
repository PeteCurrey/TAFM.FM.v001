import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { computeFinancialIntelligence } from '@/server/commercial/commercial-engine';

export async function GET() {
  const auth = await requireApiAuth('contracts:view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  if (ctx.isDemo) {
    return NextResponse.json({
      source: 'DEMONSTRATION',
      contracts: [],
      purchaseOrders: [],
      invoices: [],
      approvalLogs: [],
      financialIntelligence: computeFinancialIntelligence({
        contracts: [],
        workOrders: [],
        purchaseOrders: [],
        invoices: [],
        quotes: [],
        sites: [],
      }),
      paymentNotice: 'No payment gateway connected; invoice statuses reflect administrative tracking only.',
    });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  const [ctrRes, poRes, invRes, logRes, woRes, qtRes, siteRes] = await Promise.all([
    sb.from('contracts').select('*').eq('organisation_id', ctx.organisationId),
    sb.from('purchase_orders').select('*').eq('organisation_id', ctx.organisationId).order('issued_at', { ascending: false }),
    sb.from('invoices').select('*').eq('organisation_id', ctx.organisationId).order('due_date', { ascending: true }),
    sb.from('commercial_approval_logs').select('*').eq('organisation_id', ctx.organisationId).order('created_at', { ascending: false }).limit(50),
    sb.from('work_orders').select('site_id, priority, labour_cost_gbp, material_cost_gbp').eq('organisation_id', ctx.organisationId),
    sb.from('quotes').select('status, net_amount_gbp, amount_gbp').eq('organisation_id', ctx.organisationId),
    sb.from('sites').select('id, name, floor_area_sq_ft').eq('organisation_id', ctx.organisationId),
  ]);

  const contracts = ctrRes.data ?? [];
  const purchaseOrders = poRes.data ?? [];
  const invoices = invRes.data ?? [];
  const approvalLogs = logRes.data ?? [];

  const financialIntelligence = computeFinancialIntelligence({
    contracts: contracts.map((c) => ({
      annualValueGbp: Number(c.annual_value_gbp ?? 0),
      budgetGbp: Number(c.budget_gbp ?? 0),
    })),
    workOrders: (woRes.data ?? []).map((w) => ({
      siteId: w.site_id,
      priority: w.priority,
      labourCostGbp: Number(w.labour_cost_gbp ?? 0),
      materialCostGbp: Number(w.material_cost_gbp ?? 0),
    })),
    purchaseOrders: purchaseOrders.map((p) => ({
      siteId: p.site_id,
      committedGbp: Number(p.committed_gbp ?? 0),
    })),
    invoices: invoices.map((i) => ({
      siteId: i.site_id,
      supplierOrgId: i.supplier_org_id,
      netGbp: Number(i.net_gbp ?? i.gross_gbp ?? 0),
      paymentStatus: i.payment_status || i.status,
    })),
    quotes: (qtRes.data ?? []).map((q) => ({
      status: q.status,
      netAmountGbp: Number(q.net_amount_gbp ?? q.amount_gbp ?? 0),
    })),
    sites: (siteRes.data ?? []).map((s) => ({
      id: s.id,
      name: s.name,
      floorAreaSqFt: Number(s.floor_area_sq_ft ?? 0),
    })),
  });

  return NextResponse.json({
    source: 'SUPABASE_PRODUCTION',
    contracts,
    purchaseOrders,
    invoices,
    approvalLogs,
    financialIntelligence,
    paymentNotice: 'No payment gateway connected; invoice statuses reflect administrative tracking only.',
  });
}
