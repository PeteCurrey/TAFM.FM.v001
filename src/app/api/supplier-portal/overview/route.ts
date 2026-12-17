import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const DEMO_SUPPLIER_PAYLOAD = {
  source: 'DEMONSTRATION',
  profile: {
    company_name: 'Midlands HVAC & Mechanical Ltd (Demo)',
    primary_trades: ['HVAC & Refrigeration', 'Gas & Heating'],
    geographic_coverage: ['West Midlands', 'East Midlands', 'North West'],
    accreditations: ['F-Gas REFCOM', 'Gas Safe Commercial', 'CHAS Elite'],
    onboarding_status: 'APPROVED',
    insurance_provider: 'AXA Commercial',
    insurance_policy_no: 'AXA-PL-884210',
    insurance_expiry: '2027-09-30',
    insurance_verified: true,
  },
  operatives: [
    {
      id: 'op-1',
      full_name: 'Marcus Henderson',
      email: 'm.henderson@midlandshvac-demo.co.uk',
      phone: '07700 900123',
      trade_specialisms: ['HVAC & Refrigeration', 'F-Gas'],
      availability_status: 'ON_JOB',
    },
    {
      id: 'op-2',
      full_name: 'Callum Reid',
      email: 'c.reid@midlandshvac-demo.co.uk',
      phone: '07700 900456',
      trade_specialisms: ['Gas & Heating'],
      availability_status: 'AVAILABLE',
    },
  ],
  contracts: [
    {
      id: 'ctr-sup-1',
      contract_ref: 'TAFM-SUP-2026-04',
      title: 'Midlands & North West HVAC Subcontract Framework',
      start_date: '2026-01-01',
      end_date: '2027-12-31',
      status: 'ACTIVE',
    },
  ],
  workOrders: [
    {
      id: 'swo-1',
      wo_number: 'TAFM-WO-4829',
      title: 'Primary Chiller Circuit 2 High Head Pressure Alarm (E4)',
      trade: 'HVAC & Refrigeration',
      priority: 'P1_EMERGENCY',
      status: 'IN_PROGRESS',
      site_name: 'Colmore Row Operations Hub',
      appointment_at: '2026-12-17T09:00:00Z',
    },
    {
      id: 'swo-2',
      wo_number: 'TAFM-WO-4831',
      title: 'Quarterly AHU-01 Filter & Belt Inspection',
      trade: 'HVAC & Refrigeration',
      priority: 'P4_PLANNED',
      status: 'ASSIGNED',
      site_name: 'Spinningfields Exchange',
      appointment_at: '2026-12-19T08:30:00Z',
    },
  ],
  purchaseOrders: [
    {
      id: 'spo-1',
      po_number: 'TAFM-PO-10482',
      title: 'Condenser Fan Motor Kit — Colmore Row',
      committed_gbp: 2650,
      status: 'ISSUED',
    },
  ],
  invoices: [
    {
      id: 'sinv-1',
      invoice_number: 'INV-MHV-2026-88',
      gross_gbp: 1840,
      due_date: '2027-01-15',
      payment_status: 'ISSUED',
    },
  ],
};

const AddOperativeSchema = z.object({
  action: z.literal('ADD_OPERATIVE'),
  fullName: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().optional(),
  tradeSpecialisms: z.array(z.string()).min(1),
});

const UpdateProfileSchema = z.object({
  action: z.literal('UPDATE_PROFILE'),
  primaryTrades: z.array(z.string()).optional(),
  geographicCoverage: z.array(z.string()).optional(),
  accreditations: z.array(z.string()).optional(),
  insuranceProvider: z.string().optional(),
  insurancePolicyNo: z.string().optional(),
  insuranceExpiry: z.string().optional(),
});

export async function GET() {
  const auth = await requireApiAuth('jobs:view_assigned');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  if (ctx.role !== 'SUPPLIER_ADMIN' && ctx.role !== 'TAFM_ADMIN') {
    return NextResponse.json(
      { error: 'Forbidden: Supplier Portal access requires SUPPLIER_ADMIN or TAFM_ADMIN.' },
      { status: 403 }
    );
  }

  if (ctx.isDemo) {
    return NextResponse.json(DEMO_SUPPLIER_PAYLOAD);
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  const [profRes, opRes, ctrRes, woRes, poRes, invRes] = await Promise.all([
    sb.from('supplier_profiles').select('*').eq('organisation_id', ctx.organisationId).single(),
    sb.from('supplier_operatives').select('*').eq('organisation_id', ctx.organisationId).eq('is_active', true),
    sb.from('contracts').select('*').eq('supplier_org_id', ctx.organisationId),
    sb.from('work_orders').select('*, site:sites(name, city)').eq('assigned_supplier_id', ctx.organisationId),
    sb.from('purchase_orders').select('*').eq('supplier_org_id', ctx.organisationId),
    sb.from('invoices').select('*').eq('supplier_org_id', ctx.organisationId),
  ]);

  return NextResponse.json({
    source: 'SUPABASE_PRODUCTION',
    profile: profRes.data ?? {
      company_name: ctx.organisationName,
      primary_trades: [],
      geographic_coverage: [],
      accreditations: [],
      onboarding_status: 'PENDING_VERIFICATION',
      insurance_verified: false,
    },
    operatives: opRes.data ?? [],
    contracts: ctrRes.data ?? [],
    workOrders: (woRes.data ?? []).map((w) => {
      const siteObj = Array.isArray(w.site) ? w.site[0] : w.site;
      return { ...w, site_name: siteObj?.name || 'Assigned Site' };
    }),
    purchaseOrders: poRes.data ?? [],
    invoices: invRes.data ?? [],
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth('users:manage_org', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  try {
    const body = await req.json();
    if (body?.action === 'ADD_OPERATIVE') {
      const parsed = AddOperativeSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid operative payload.' }, { status: 400 });
      }
      const { data, error } = await sb
        .from('supplier_operatives')
        .insert({
          organisation_id: auth.ctx.organisationId,
          full_name: parsed.data.fullName,
          email: parsed.data.email.toLowerCase(),
          phone: parsed.data.phone ?? null,
          trade_specialisms: parsed.data.tradeSpecialisms,
        })
        .select('id')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, id: data?.id });
    }

    const parsedProf = UpdateProfileSchema.safeParse(body);
    if (!parsedProf.success) {
      return NextResponse.json({ error: 'Invalid profile update.' }, { status: 400 });
    }

    await sb.from('supplier_profiles').upsert({
      organisation_id: auth.ctx.organisationId,
      company_name: auth.ctx.organisationName,
      primary_trades: parsedProf.data.primaryTrades ?? [],
      geographic_coverage: parsedProf.data.geographicCoverage ?? [],
      accreditations: parsedProf.data.accreditations ?? [],
      insurance_provider: parsedProf.data.insuranceProvider ?? null,
      insurance_policy_no: parsedProf.data.insurancePolicyNo ?? null,
      insurance_expiry: parsedProf.data.insuranceExpiry ?? null,
      updated_at: new Date().toISOString(),
    });

    await recordAuditLog({
      organisationId: auth.ctx.organisationId,
      actorId: auth.ctx.userId,
      action: 'SUPPLIER_PROFILE_UPDATED',
      entityType: 'SUPPLIER_PROFILE',
      entityId: auth.ctx.organisationId,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
