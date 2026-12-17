import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';

const DEMO_COMMUNICATIONS = [
  {
    id: 'comm-01',
    category: 'WORK_ORDER',
    subject: 'TAFM-WO-4829: Engineer On Site — Chiller CH-02 Condenser Fan',
    body: 'Senior F-Gas engineer Marcus Henderson has arrived at Colmore Row Operations Hub and is isolating condenser fan #3 for winding resistance testing.',
    sender_name: 'TAFM National Dispatch',
    reference_code: 'TAFM-WO-4829',
    created_at: '2026-12-17T10:12:00Z',
  },
  {
    id: 'comm-02',
    category: 'APPROVAL_REQUEST',
    subject: 'Quotation QT-2026-121 Awaiting Client Approval (£2,650 ex VAT)',
    body: 'Pre-emptive condenser fan motor replacement kit & VFD contactor scoped for Colmore Row Operations Hub to restore N+1 server suite cooling resilience.',
    sender_name: 'TAFM Commercial Desk',
    reference_code: 'QT-2026-121',
    created_at: '2026-12-17T09:30:00Z',
  },
  {
    id: 'comm-03',
    category: 'COMPLIANCE_NOTICE',
    subject: 'Overdue Statutory EICR — George Street Chambers (Edinburgh)',
    body: '5-Year Fixed Wire Electrical Inspection (BS 7671) passed due date on 10 Dec 2026. Immediate out-of-hours LV isolation window requested.',
    sender_name: 'TAFM Compliance Assurance',
    reference_code: 'EICR-EDN-2021-09',
    created_at: '2026-12-16T15:00:00Z',
  },
  {
    id: 'comm-04',
    category: 'SUPPLIER',
    subject: 'Water Hygiene Sentinel Audit Scheduled — Spinningfields Exchange',
    body: 'HydroSense Water Hygiene engineer Liam Gallagher confirmed attendance at 13:30 with calibrated thermal logger for calorifier return loop.',
    sender_name: 'HydroSense Partner Portal',
    reference_code: 'TAFM-WO-4827',
    created_at: '2026-12-16T11:45:00Z',
  },
  {
    id: 'comm-05',
    category: 'DOCUMENT',
    subject: 'Thermographic Survey Report Archived — DB-04',
    body: 'Basement switchroom DB-04 thermal inspection report uploaded to Document Vault with L2 68°C anomaly plate.',
    sender_name: 'TAFM Engineering QA',
    reference_code: 'DOC-EDN-DB04',
    created_at: '2026-12-15T17:20:00Z',
  },
  {
    id: 'comm-06',
    category: 'ANNOUNCEMENT',
    subject: 'Christmas & New Year 24/7 P1 Emergency Desk Cover',
    body: 'TAFM National Helpdesk (020 4617 0228) and regional M&E duty engineers remain on 24/7 standby throughout the festive period.',
    sender_name: 'TAFM Operations Director',
    reference_code: 'ANN-2026-Q4',
    created_at: '2026-12-14T09:00:00Z',
  },
];

const CreateCommSchema = z.object({
  category: z.enum([
    'WORK_ORDER',
    'SUPPLIER',
    'SERVICE_UPDATE',
    'APPROVAL_REQUEST',
    'COMPLIANCE_NOTICE',
    'DOCUMENT',
    'ANNOUNCEMENT',
  ]),
  subject: z.string().trim().min(3).max(200),
  body: z.string().trim().min(3).max(2000),
  referenceCode: z.string().max(60).optional(),
});

export async function GET() {
  const auth = await requireApiAuth('sites:view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.ctx.isDemo) {
    return NextResponse.json({
      source: 'DEMONSTRATION',
      communications: DEMO_COMMUNICATIONS,
    });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  const { data, error } = await sb
    .from('client_communications')
    .select('*')
    .eq('organisation_id', auth.ctx.organisationId)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    source: 'SUPABASE_PRODUCTION',
    communications: data ?? [],
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth('jobs:create');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.ctx.isDemo) {
    return NextResponse.json({ ok: true, persisted: 'DEMO_LOCAL' });
  }

  try {
    const body = await req.json();
    const parsed = CreateCommSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid communication payload.' }, { status: 400 });
    }

    const sb = getServiceSupabaseClient();
    if (!sb) {
      return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
    }

    const { data, error } = await sb
      .from('client_communications')
      .insert({
        organisation_id: auth.ctx.organisationId,
        category: parsed.data.category,
        subject: parsed.data.subject,
        body: parsed.data.body,
        sender_name: auth.ctx.fullName,
        sender_id: auth.ctx.userId,
        reference_code: parsed.data.referenceCode ?? null,
      })
      .select('id')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, id: data?.id });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
