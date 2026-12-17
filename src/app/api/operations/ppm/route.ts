import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';

const CreatePpmSchema = z.object({
  organisationId: z.string().uuid(),
  siteId: z.string().uuid(),
  assetId: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(3),
  trade: z.string().trim().min(2),
  sfg20TaskRef: z.string().optional(),
  frequency: z.enum(['WEEKLY', 'MONTHLY', 'QUARTERLY', 'SEMI_ANNUAL', 'ANNUAL', 'FIVE_YEAR']),
  seasonalWindow: z.string().optional(),
  isStatutory: z.boolean().default(false),
  nextDueDate: z.string(),
});

export async function GET() {
  const auth = await requireApiAuth('sites:view', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  let q = sb.from('ppm_schedules').select('*, site:sites(name, region)').order('next_due_date');
  if (auth.ctx.role !== 'TAFM_ADMIN') {
    q = q.eq('organisation_id', auth.ctx.organisationId);
  }
  const { data, error } = await q;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ schedules: data ?? [] });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth('platform:admin', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const parsed = CreatePpmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid PPM schedule payload.' }, { status: 400 });
    }

    const { data, error } = await sb
      .from('ppm_schedules')
      .insert({
        organisation_id: parsed.data.organisationId,
        site_id: parsed.data.siteId,
        asset_id: parsed.data.assetId ?? null,
        title: parsed.data.title,
        trade: parsed.data.trade,
        sfg20_task_ref: parsed.data.sfg20TaskRef ?? null,
        frequency: parsed.data.frequency,
        seasonal_window: parsed.data.seasonalWindow ?? null,
        is_statutory: parsed.data.isStatutory,
        next_due_date: parsed.data.nextDueDate,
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
