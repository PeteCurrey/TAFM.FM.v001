import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import {
  INITIAL_ASSETS,
  INITIAL_COMPLIANCE_ITEMS,
  INITIAL_PORTAL_SITES,
  INITIAL_QUOTES,
  INITIAL_WORK_ORDERS,
  type PortalAsset,
  type PortalComplianceItem,
  type PortalQuote,
  type PortalSite,
  type PortalWorkOrder,
} from '@/data/tafm-portal-data';

export async function GET() {
  const auth = await requireApiAuth('sites:view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;

  // Isolated demonstration sandbox never reads production Supabase records
  if (ctx.isDemo) {
    return NextResponse.json({
      source: 'DEMONSTRATION',
      sites: INITIAL_PORTAL_SITES,
      workOrders: INITIAL_WORK_ORDERS,
      complianceItems: INITIAL_COMPLIANCE_ITEMS,
      assets: INITIAL_ASSETS,
      quotes: INITIAL_QUOTES,
    });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json(
      { error: 'Supabase is not configured for production portfolio queries.' },
      { status: 503 }
    );
  }

  let sitesQuery = sb
    .from('sites')
    .select('*')
    .eq('organisation_id', ctx.organisationId);
  if (ctx.scopedSiteIds && ctx.scopedSiteIds.length > 0) {
    sitesQuery = sitesQuery.in('id', ctx.scopedSiteIds);
  }

  const [sitesRes, woRes, cmpRes, astRes, qtRes] = await Promise.all([
    sitesQuery,
    sb
      .from('work_orders')
      .select('*, site:sites(name)')
      .eq('organisation_id', ctx.organisationId)
      .order('created_at', { ascending: false })
      .limit(100),
    sb
      .from('compliance_records')
      .select('*, site:sites(name)')
      .eq('organisation_id', ctx.organisationId)
      .order('next_due_at', { ascending: true }),
    sb
      .from('assets')
      .select('*, site:sites(name)')
      .eq('organisation_id', ctx.organisationId),
    sb
      .from('quotes')
      .select('*, site:sites(name)')
      .eq('organisation_id', ctx.organisationId)
      .order('created_at', { ascending: false }),
  ]);

  const sites: PortalSite[] = (sitesRes.data ?? []).map((row) => ({
    id: row.id,
    siteCode: row.site_code,
    name: row.name,
    city: row.city,
    region: row.region,
    postcode: row.postcode,
    address: row.address_line1,
    siteType: row.site_type,
    buildingCategory: row.building_type || 'Commercial Office',
    latitude: Number(row.latitude ?? 51.5074),
    longitude: Number(row.longitude ?? -0.1278),
    giaSqFt: row.floor_area_sq_ft ?? 0,
    floorsCount: row.floors_count ?? 1,
    occupancyCount: row.occupancy_count ?? 0,
    operatingHours: row.operating_hours || 'Mon–Fri 08:00–18:00',
    accessArrangements: row.access_arrangements || 'Standard reception sign-in',
    contractRef: row.contract_ref || 'TAFM-ACTIVE',
    status:
      row.health_status === 'CRITICAL_ALERT'
        ? 'Critical Alert'
        : row.health_status === 'ATTENTION_REQUIRED'
        ? 'Attention Required'
        : 'Operational',
    complianceScore: 100,
    slaAdherence: 100,
    energyRating: 'EPC —',
    siteLead: 'TAFM Account Lead',
    imageSrc: '/images/tafm-london-commercial-estates.jpg',
    annualPpmBudgetGbp: 0,
    ytdReactiveSpendGbp: 0,
    ytdCapexSpendGbp: 0,
    contacts: Array.isArray(row.responsible_contacts) ? row.responsible_contacts : [],
    telemetry: {
      bmsStatus: 'Offline',
      connectionStatus: 'UNAVAILABLE',
      avgTempC: 0,
      hvacLoadPct: 0,
      powerDrawKw: 0,
      co2Ppm: 0,
      waterTempCompliance: 'Pass',
      lastUpdated: 'Not Connected',
    },
  }));

  const workOrders: PortalWorkOrder[] = (woRes.data ?? []).map((row) => ({
    id: row.id,
    number: row.wo_number,
    siteId: row.site_id,
    siteName: row.site?.name || 'Managed Site',
    title: row.title,
    description: row.description,
    trade: row.trade,
    priority: row.priority,
    status: row.status,
    slaTarget: row.priority === 'P1_EMERGENCY' ? '4h Emergency' : '24h Urgent',
    slaRemaining: row.sla_due_at ? `Due ${String(row.sla_due_at).slice(0, 10)}` : 'Active',
    assignedEngineer: 'TAFM Duty Engineer',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    timeline: [
      {
        timestamp: String(row.created_at).slice(11, 16),
        actor: 'TAFM CAFM',
        note: 'Work order recorded in Supabase.',
      },
    ],
  }));

  const complianceItems: PortalComplianceItem[] = (cmpRes.data ?? []).map((row) => ({
    id: row.id,
    siteId: row.site_id,
    siteName: row.site?.name || 'Managed Site',
    regulation: row.regulation,
    title: row.title,
    category: 'Electrical',
    status: row.status,
    nextDueAt: row.next_due_at,
    lastCompletedAt: row.created_at ? String(row.created_at).slice(0, 10) : '',
    certificateRef: row.certificate_ref || 'PENDING',
    responsibleParty: 'TAFM Compliance',
  }));

  const assets: PortalAsset[] = (astRes.data ?? []).map((row) => ({
    id: row.id,
    assetTag: row.asset_tag,
    qrCode: row.qr_code || row.asset_tag,
    siteId: row.site_id,
    siteName: row.site?.name || 'Managed Site',
    zoneId: row.zone_id || '',
    name: row.name,
    category: row.category || 'HVAC',
    sfg20Code: row.sfg20_code || 'SFG20',
    manufacturer: row.manufacturer || '—',
    model: row.model || '—',
    serialNumber: row.serial_number || '—',
    location: 'On Site',
    condition:
      row.condition_grade === 'A'
        ? 'A - Good'
        : row.condition_grade === 'B'
        ? 'B - Fair'
        : row.condition_grade === 'D'
        ? 'D - Critical'
        : 'C - Ageing',
    criticality: row.criticality || 'MEDIUM',
    lifecycleStage: row.lifecycle_stage || 'OPERATION',
    installYear: row.installation_date ? Number(String(row.installation_date).slice(0, 4)) : 2022,
    installationDate: row.installation_date || '2022-01-01',
    warrantyExpiry: row.warranty_expiry || '2027-01-01',
    expectedLifecycleYears: row.expected_lifecycle_years ?? 12,
    replacementYear: 2034,
    replacementCostGbp: Number(row.replacement_cost_gbp ?? 0),
    annualMaintenanceSpendGbp: Number(row.annual_maintenance_spend_gbp ?? 0),
    maintenanceRequirements: row.maintenance_requirements || 'SFG20 scheduled maintenance',
    lastServiceDate: String(row.created_at).slice(0, 10),
  }));

  const quotes: PortalQuote[] = (qtRes.data ?? []).map((row) => ({
    id: row.id,
    quoteNumber: row.quote_number,
    siteId: row.site_id,
    siteName: row.site?.name || 'Managed Site',
    title: row.title,
    scopeSummary: row.title,
    trade: 'Remedial Works',
    amountGbp: Number(row.amount_gbp ?? 0),
    status: row.status,
    issuedAt: String(row.created_at).slice(0, 10),
    validUntil: String(row.created_at).slice(0, 10),
  }));

  return NextResponse.json({
    source: 'SUPABASE_PRODUCTION',
    sites,
    workOrders,
    complianceItems,
    assets,
    quotes,
  });
}
