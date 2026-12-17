import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import {
  filterEcosystemMessagesForRole,
  type EcosystemMessageRecord,
} from '@/server/operations/qualification-gate';

const DEMO_ECOSYSTEM_MESSAGES: EcosystemMessageRecord[] = [
  {
    id: 'eco-1',
    organisationId: 'demo-org-meridian-estates',
    supplierOrgId: 'demo-org-supplier-01',
    engineerUserId: 'demo-eng-001',
    visibility: 'ALL_PARTIES',
    senderName: 'TAFM National Dispatch',
    senderRole: 'TAFM_ADMIN',
    message: 'TAFM-WO-4829: Roof plant key is held at Colmore Row main security desk; escort required.',
    createdAt: '2026-12-17T08:42:00Z',
  },
  {
    id: 'eco-2',
    organisationId: 'demo-org-meridian-estates',
    supplierOrgId: 'demo-org-supplier-01',
    engineerUserId: 'demo-eng-001',
    visibility: 'TAFM_SUPPLIER',
    senderName: 'TAFM Commercial',
    senderRole: 'TAFM_ADMIN',
    message: 'PO TAFM-PO-10482 issued to Midlands HVAC for condenser fan motor kit.',
    createdAt: '2026-12-17T09:15:00Z',
  },
];

const PostMsgSchema = z.object({
  message: z.string().trim().min(2).max(1000),
  visibility: z
    .enum(['ALL_PARTIES', 'TAFM_SUPPLIER', 'TAFM_ENGINEER', 'CLIENT_TAFM'])
    .default('ALL_PARTIES'),
  workOrderId: z.string().uuid().optional(),
});

export async function GET() {
  const auth = await requireApiAuth('jobs:view_assigned');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.ctx.isDemo) {
    return NextResponse.json({
      source: 'DEMONSTRATION',
      messages: filterEcosystemMessagesForRole(DEMO_ECOSYSTEM_MESSAGES, auth.ctx),
    });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  const { data } = await sb
    .from('ecosystem_communications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  const mapped: EcosystemMessageRecord[] = (data ?? []).map((r) => ({
    id: r.id,
    organisationId: r.organisation_id,
    supplierOrgId: r.supplier_org_id,
    engineerUserId: r.engineer_user_id,
    visibility: r.visibility,
    senderName: r.sender_name,
    senderRole: r.sender_role,
    message: r.message,
    createdAt: r.created_at,
  }));

  return NextResponse.json({
    source: 'SUPABASE_PRODUCTION',
    messages: filterEcosystemMessagesForRole(mapped, auth.ctx),
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth('jobs:update_status');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.ctx.isDemo) {
    return NextResponse.json({ ok: true, persisted: 'DEMO_LOCAL' });
  }

  try {
    const body = await req.json();
    const parsed = PostMsgSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid message payload.' }, { status: 400 });
    }

    const sb = getServiceSupabaseClient();
    if (!sb) {
      return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
    }

    await sb.from('ecosystem_communications').insert({
      organisation_id: auth.ctx.organisationId,
      work_order_id: parsed.data.workOrderId ?? null,
      supplier_org_id: auth.ctx.role === 'SUPPLIER_ADMIN' ? auth.ctx.organisationId : null,
      engineer_user_id: auth.ctx.role === 'ENGINEER' ? auth.ctx.userId : null,
      sender_id: auth.ctx.userId,
      sender_name: auth.ctx.fullName,
      sender_role: auth.ctx.role,
      visibility: parsed.data.visibility,
      message: parsed.data.message,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
