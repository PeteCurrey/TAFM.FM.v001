import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { isSupabaseAuthConfigured } from '@/lib/portal/session';
import { recordAuditLog, recordSecurityEvent } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const AcceptSchema = z.object({
  token: z.string().min(16),
  fullName: z.string().trim().min(2),
  password: z.string().min(12, 'Password must be at least 12 characters.'),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const parsed = AcceptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid invitation payload.' },
        { status: 400 }
      );
    }

    if (!isSupabaseAuthConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        { error: 'Invitation registration requires Supabase Auth configuration.' },
        { status: 503 }
      );
    }

    const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;
    const adminSb = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY);

    const tokenHash = crypto.createHash('sha256').update(parsed.data.token).digest('hex');
    const { data: invite, error: invErr } = await adminSb
      .from('user_invitations')
      .select('*')
      .eq('token_hash', tokenHash)
      .is('accepted_at', null)
      .is('revoked_at', null)
      .single();

    if (invErr || !invite || new Date(invite.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: 'Invitation is invalid or has expired.' }, { status: 400 });
    }

    const { data: created, error: createErr } = await adminSb.auth.admin.createUser({
      email: invite.email,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: { full_name: parsed.data.fullName },
    });

    if (createErr || !created.user) {
      return NextResponse.json({ error: createErr?.message || 'Unable to create user.' }, { status: 400 });
    }

    await adminSb.from('user_profiles').insert({
      id: created.user.id,
      email: invite.email,
      full_name: parsed.data.fullName,
      is_active: true,
    });

    await adminSb.from('organisation_memberships').insert({
      organisation_id: invite.organisation_id,
      user_id: created.user.id,
      role: invite.role,
      permissions: invite.permissions ?? [],
      scoped_site_ids: invite.scoped_site_ids ?? null,
      is_active: true,
    });

    await adminSb
      .from('user_invitations')
      .update({ accepted_at: new Date().toISOString() })
      .eq('id', invite.id);

    await recordAuditLog({
      organisationId: invite.organisation_id,
      actorId: created.user.id,
      action: 'INVITATION_ACCEPTED',
      entityType: 'USER',
      entityId: created.user.id,
      ipAddress: ip,
    });

    await recordSecurityEvent({
      eventType: 'LOGIN_SUCCESS',
      severity: 'INFO',
      userId: created.user.id,
      email: invite.email,
      organisationId: invite.organisation_id,
      ipAddress: ip,
      details: { via: 'invitation' },
    });

    return NextResponse.json({ ok: true, email: invite.email });
  } catch {
    return NextResponse.json({ error: 'Failed to accept invitation.' }, { status: 500 });
  }
}
