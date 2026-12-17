import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { validateStatusTransition, type OperationalStatus } from '@/server/operations/work-order-lifecycle';
import { recordAuditLog } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const EngineerSyncSchema = z.object({
  toStatus: z.enum(['ACCEPTED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED']).optional(),
  completionNotes: z.string().optional(),
  checklist: z.array(z.object({ label: z.string(), checked: z.boolean() })).optional(),
  materials: z
    .array(
      z.object({
        itemType: z.enum(['LABOUR', 'MATERIAL']),
        description: z.string().min(1),
        quantity: z.number().positive(),
        unitCostGbp: z.number().nonnegative(),
      })
    )
    .optional(),
  beforePhotoDataUrl: z.string().optional(),
  afterPhotoDataUrl: z.string().optional(),
  signatureDataUrl: z.string().optional(),
  capturedOffline: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireApiAuth('jobs:view_assigned');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  if (ctx.isDemo) {
    return NextResponse.json({
      source: 'DEMONSTRATION',
      jobs: [],
    });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  let query = sb
    .from('work_orders')
    .select('*, site:sites(name, address_line1, city, postcode, access_arrangements)')
    .order('sla_due_at', { ascending: true });

  if (ctx.role !== 'TAFM_ADMIN') {
    query = query.eq('assigned_engineer_id', ctx.userId);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ source: 'SUPABASE_PRODUCTION', jobs: data ?? [] });
}

export async function PATCH() {
  return NextResponse.json({ error: 'Use /api/engineer/jobs/[id]' }, { status: 400 });
}
