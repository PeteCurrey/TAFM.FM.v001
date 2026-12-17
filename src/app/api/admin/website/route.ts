import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';

const SettingsSchema = z.object({
  announcement_active: z.boolean(),
  announcement_text: z.string().max(300),
  maintenance_mode: z.boolean(),
  primary_phone: z.string().min(5).max(40),
  primary_email: z.string().email(),
  helpdesk_email: z.string().email(),
});

export async function GET() {
  const auth = await requireApiAuth('platform:admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  const { data } = await sb
    .from('website_settings')
    .select('*')
    .eq('id', 'default')
    .single();

  return NextResponse.json({
    settings: data ?? {
      id: 'default',
      announcement_active: false,
      announcement_text: '',
      maintenance_mode: false,
      primary_phone: '020 4617 0228',
      primary_email: 'enquiries@tafm.co.uk',
      helpdesk_email: 'helpdesk@tafm.co.uk',
    },
  });
}

export async function PATCH(req: Request) {
  const auth = await requireApiAuth('platform:admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const parsed = SettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid website settings payload.' }, { status: 400 });
    }

    const { error } = await sb.from('website_settings').upsert({
      id: 'default',
      ...parsed.data,
      updated_by: auth.ctx.email,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
