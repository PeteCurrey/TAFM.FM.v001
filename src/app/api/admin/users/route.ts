import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { isSupabaseAuthConfigured, requireApiAuth } from '@/lib/portal/session';
import { hasPermission } from '@/server/security/rbac';
import { revokeUserSessions, setUserSuspended } from '@/server/security/session-tokens';
import { getRecentSecurityEvents, recordAuditLog, recordSecurityEvent } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

const InviteSchema = z.object({
  email: z.string().trim().email(),
  organisationId: z.string().min(1),
  role: z.enum(['TAFM_ADMIN', 'CLIENT_ADMIN', 'CLIENT_USER', 'SUPPLIER_ADMIN', 'ENGINEER']),
  scopedSiteIds: z.array(z.string()).nullable().optional(),
});

const PatchUserSchema = z.object({
  userId: z.string().min(1),
  action: z.enum(['SUSPEND', 'ACTIVATE', 'REVOKE_SESSIONS', 'UPDATE_ROLE']),
  role: z.enum(['TAFM_ADMIN', 'CLIENT_ADMIN', 'CLIENT_USER', 'SUPPLIER_ADMIN', 'ENGINEER']).optional(),
});

export async function GET() {
  const auth = await requireApiAuth('users:manage_org', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  const isGlobal = hasPermission(ctx, 'users:manage_global');

  if (isSupabaseAuthConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;
    const adminSb = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY);

    let membershipQuery = adminSb
      .from('organisation_memberships')
      .select('id, organisation_id, role, is_active, scoped_site_ids, user:user_profiles(id, email, full_name, is_active, last_login_at), organisation:organisations(name, org_type)');

    if (!isGlobal) {
      membershipQuery = membershipQuery.eq('organisation_id', ctx.organisationId);
    }

    const { data: memberships } = await membershipQuery;
    return NextResponse.json({
      memberships: memberships ?? [],
      securityEvents: isGlobal ? getRecentSecurityEvents() : [],
    });
  }

  return NextResponse.json({
    memberships: [],
    securityEvents: isGlobal ? getRecentSecurityEvents() : [],
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth('users:manage_org', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  const ip = getClientIp(req);

  try {
    const body = await req.json();
    const parsed = InviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid invitation payload.' }, { status: 400 });
    }

    const isGlobal = hasPermission(ctx, 'users:manage_global');
    if (!isGlobal && parsed.data.organisationId !== ctx.organisationId) {
      return NextResponse.json(
        { error: 'Forbidden: cannot invite users into another organisation.' },
        { status: 403 }
      );
    }
    if (!isGlobal && parsed.data.role === 'TAFM_ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden: only TAFM_ADMIN can grant TAFM_ADMIN role.' },
        { status: 403 }
      );
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

    if (isSupabaseAuthConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;
      const adminSb = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY);
      await adminSb.from('user_invitations').insert({
        organisation_id: parsed.data.organisationId,
        email: parsed.data.email.toLowerCase(),
        role: parsed.data.role,
        scoped_site_ids: parsed.data.scopedSiteIds ?? null,
        token_hash: tokenHash,
        invited_by_id: ctx.userId,
        expires_at: expiresAt,
      });
    }

    await recordSecurityEvent({
      eventType: 'USER_INVITED',
      severity: 'INFO',
      userId: ctx.userId,
      email: parsed.data.email.toLowerCase(),
      organisationId: parsed.data.organisationId,
      ipAddress: ip,
      details: { role: parsed.data.role },
    });

    await recordAuditLog({
      organisationId: parsed.data.organisationId,
      actorId: ctx.userId,
      action: 'USER_INVITED',
      entityType: 'INVITATION',
      entityId: parsed.data.email.toLowerCase(),
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true, expiresAt });
  } catch {
    return NextResponse.json({ error: 'Failed to create invitation.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const auth = await requireApiAuth('users:manage_org', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  const ip = getClientIp(req);

  try {
    const body = await req.json();
    const parsed = PatchUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid user update payload.' }, { status: 400 });
    }

    const { userId, action, role } = parsed.data;

    if (action === 'SUSPEND') {
      setUserSuspended(userId, true);
      revokeUserSessions(userId, 999);
    } else if (action === 'ACTIVATE') {
      setUserSuspended(userId, false);
    } else if (action === 'REVOKE_SESSIONS') {
      revokeUserSessions(userId, 999);
    }

    if (isSupabaseAuthConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;
      const adminSb = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY);

      if (action === 'SUSPEND') {
        await adminSb
          .from('user_profiles')
          .update({ is_active: false, suspended_at: new Date().toISOString() })
          .eq('id', userId);
        await adminSb.auth.admin.signOut(userId, 'global');
      } else if (action === 'ACTIVATE') {
        await adminSb
          .from('user_profiles')
          .update({ is_active: true, suspended_at: null })
          .eq('id', userId);
      } else if (action === 'REVOKE_SESSIONS') {
        await adminSb.auth.admin.signOut(userId, 'global');
      } else if (action === 'UPDATE_ROLE' && role) {
        await adminSb
          .from('organisation_memberships')
          .update({ role })
          .eq('user_id', userId)
          .eq('organisation_id', ctx.organisationId);
      }
    }

    await recordSecurityEvent({
      eventType: 'USER_STATUS_CHANGED',
      severity: 'INFO',
      userId: ctx.userId,
      organisationId: ctx.organisationId,
      ipAddress: ip,
      details: { targetUserId: userId, action, role },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update user.' }, { status: 500 });
  }
}
