import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  buildDemoToken,
  getPostLoginDestination,
  isSupabaseAuthConfigured,
  PORTAL_COOKIE_NAME,
  SUPABASE_ACCESS_COOKIE,
  type PortalRole,
} from '@/lib/portal/session';
import { signSessionToken } from '@/server/security/session-tokens';
import { checkRateLimit, getClientIp } from '@/server/security/rate-limit';
import { verifySameOrigin } from '@/server/security/csrf';
import { recordSecurityEvent } from '@/server/security/audit-log';
import type { PlatformRole } from '@/server/security/rbac';

const COOKIE_BASE = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export async function POST(req: Request) {
  const ip = getClientIp(req);

  if (!verifySameOrigin(req)) {
    await recordSecurityEvent({
      eventType: 'ACCESS_DENIED',
      severity: 'WARN',
      ipAddress: ip,
      details: { reason: 'CSRF origin mismatch on /api/auth/login' },
    });
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }

  const rl = checkRateLimit(`login:${ip}`, 15, 5 * 60 * 1000);
  if (!rl.allowed) {
    await recordSecurityEvent({
      eventType: 'RATE_LIMITED',
      severity: 'WARN',
      ipAddress: ip,
      details: { route: '/api/auth/login' },
    });
    return NextResponse.redirect(new URL('/login?error=rate_limited', req.url), 303);
  }

  try {
    const formData = await req.formData();
    const mode = String(formData.get('mode') ?? 'credentials');
    const email = String(formData.get('email') ?? '').trim().toLowerCase();
    const password = String(formData.get('password') ?? '');
    const roleHintRaw = String(formData.get('role_hint') ?? 'CLIENT').toUpperCase();
    const redirectParam = formData.get('redirect') ? String(formData.get('redirect')) : null;

    const roleHint: PortalRole =
      roleHintRaw === 'ADMIN' || roleHintRaw === 'SUPPLIER' || roleHintRaw === 'ENGINEER'
        ? (roleHintRaw as PortalRole)
        : 'CLIENT';

    if (mode === 'demo') {
      const { token, session } = buildDemoToken(roleHint);
      const destination = getPostLoginDestination(roleHint, session.platformRole, redirectParam);
      const response = NextResponse.redirect(new URL(destination, req.url), 303);

      response.cookies.set(PORTAL_COOKIE_NAME, token, {
        ...COOKIE_BASE,
        maxAge: 60 * 60 * 4,
      });

      await recordSecurityEvent({
        eventType: 'DEMO_LOGIN',
        severity: 'INFO',
        userId: session.userId,
        email: session.email,
        organisationId: session.orgId,
        ipAddress: ip,
        details: { role: roleHint },
      });

      return response;
    }

    if (!email || !password) {
      return NextResponse.redirect(new URL('/login?error=invalid_credentials', req.url), 303);
    }

    if (!isSupabaseAuthConfigured()) {
      await recordSecurityEvent({
        eventType: 'LOGIN_FAILED',
        severity: 'WARN',
        email,
        ipAddress: ip,
        details: { reason: 'Supabase Auth not configured; production login failed closed.' },
      });
      return NextResponse.redirect(new URL('/login?error=auth_not_configured', req.url), 303);
    }

    const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    const supabase = createClient(url, anonKey);
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user || !authData.session) {
      await recordSecurityEvent({
        eventType: 'LOGIN_FAILED',
        severity: 'WARN',
        email,
        ipAddress: ip,
        details: { reason: authError?.message || 'Invalid credentials' },
      });
      return NextResponse.redirect(new URL('/login?error=invalid_credentials', req.url), 303);
    }

    if (!authData.user.email_confirmed_at) {
      return NextResponse.redirect(new URL('/login?error=email_unverified', req.url), 303);
    }

    let fullName = authData.user.user_metadata?.full_name || email;
    let orgId = '';
    let orgName = 'TAFM Organisation';
    let orgType: 'CLIENT' | 'SUPPLIER' | 'INTERNAL' = 'CLIENT';
    let platformRole: PlatformRole = 'CLIENT_USER';
    let scopedSiteIds: string[] | null = null;
    let tokenVersion = 1;

    if (serviceKey) {
      const adminSb = createClient(url, serviceKey);
      const { data: profile } = await adminSb
        .from('user_profiles')
        .select('full_name, is_active, token_version')
        .eq('id', authData.user.id)
        .single();

      if (profile && !profile.is_active) {
        await recordSecurityEvent({
          eventType: 'LOGIN_FAILED',
          severity: 'WARN',
          userId: authData.user.id,
          email,
          ipAddress: ip,
          details: { reason: 'Account suspended' },
        });
        return NextResponse.redirect(new URL('/login?error=account_suspended', req.url), 303);
      }

      if (profile) {
        fullName = profile.full_name || fullName;
        tokenVersion = profile.token_version ?? 1;
      }

      const { data: memberships } = await adminSb
        .from('organisation_memberships')
        .select('organisation_id, role, scoped_site_ids, is_active, organisation:organisations(name, org_type, status)')
        .eq('user_id', authData.user.id)
        .eq('is_active', true);

      const activeMembership = memberships?.[0] as
        | {
            organisation_id: string;
            role: PlatformRole;
            scoped_site_ids: string[] | null;
            organisation?: { name: string; org_type: 'CLIENT' | 'SUPPLIER' | 'INTERNAL'; status: string };
          }
        | undefined;

      if (!activeMembership) {
        return NextResponse.redirect(new URL('/login?error=no_active_membership', req.url), 303);
      }

      orgId = activeMembership.organisation_id;
      platformRole = activeMembership.role;
      scopedSiteIds = activeMembership.scoped_site_ids;
      orgName = activeMembership.organisation?.name || orgName;
      orgType = activeMembership.organisation?.org_type || orgType;

      await adminSb
        .from('user_profiles')
        .update({ last_login_at: new Date().toISOString() })
        .eq('id', authData.user.id);
    }

    const signedToken = signSessionToken({
      sub: authData.user.id,
      email,
      fullName,
      orgId,
      orgName,
      orgType,
      role: platformRole,
      scopedSiteIds,
      tokenVersion,
      isDemo: false,
    });

    const destination = getPostLoginDestination(roleHint, platformRole, redirectParam);
    const response = NextResponse.redirect(new URL(destination, req.url), 303);

    response.cookies.set(PORTAL_COOKIE_NAME, signedToken, {
      ...COOKIE_BASE,
      maxAge: 60 * 60 * 8,
    });
    response.cookies.set(SUPABASE_ACCESS_COOKIE, authData.session.access_token, {
      ...COOKIE_BASE,
      maxAge: 60 * 60 * 8,
    });

    await recordSecurityEvent({
      eventType: 'LOGIN_SUCCESS',
      severity: 'INFO',
      userId: authData.user.id,
      email,
      organisationId: orgId,
      ipAddress: ip,
      details: { role: platformRole },
    });

    return response;
  } catch {
    return NextResponse.redirect(new URL('/login?error=invalid_credentials', req.url), 303);
  }
}
