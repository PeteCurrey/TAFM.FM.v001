import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';

const PatchLeadSchema = z.object({
  action: z.enum(['UPDATE', 'MARK_ALL_READ']).default('UPDATE'),
  id: z.string().uuid().optional(),
  status: z.enum(['NEW', 'REVIEWED', 'QUALIFIED', 'ARCHIVED']).optional(),
  isRead: z.boolean().optional(),
  adminNotes: z.string().max(4000).optional(),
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

  const { data, error } = await sb
    .from('tafm_enquiries')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const leads = data ?? [];
  const unreadCount = leads.filter((l) => !l.is_read).length;

  return NextResponse.json({ leads, unreadCount });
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
    const parsed = PatchLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid lead update payload.' }, { status: 400 });
    }

    if (parsed.data.action === 'MARK_ALL_READ') {
      const { error } = await sb
        .from('tafm_enquiries')
        .update({ is_read: true })
        .eq('is_read', false);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    if (!parsed.data.id) {
      return NextResponse.json({ error: 'Lead id is required.' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (parsed.data.status) {
      updates.status = parsed.data.status;
      if (parsed.data.status !== 'NEW') {
        updates.reviewed_at = new Date().toISOString();
      }
    }
    if (parsed.data.isRead !== undefined) {
      updates.is_read = parsed.data.isRead;
    }
    if (parsed.data.adminNotes !== undefined) {
      updates.admin_notes = parsed.data.adminNotes;
    }

    const { error } = await sb
      .from('tafm_enquiries')
      .update(updates)
      .eq('id', parsed.data.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }
}
