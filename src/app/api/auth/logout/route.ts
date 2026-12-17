import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  getAuthenticatedContext,
  isSupabaseAuthConfigured,
  PORTAL_COOKIE_NAME,
  SUPABASE_ACCESS_COOKIE,
} from '@/lib/portal/session';
import { revokeUserSessions } from '@/server/security/session-tokens';
import { recordSecurityEvent } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

export async function POST(req: Request) {
  const ctx = await getAuthenticatedContext();
  const ip = getClientIp(req);

  const urlObj = new URL(req.url);
  const globalLogout = urlObj.searchParams.get('scope') === 'global';

  if (ctx) {
    if (globalLogout) {
      revokeUserSessions(ctx.userId, ctx.tokenVersion + 1);

      if (!ctx.isDemo && isSupabaseAuthConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;
        const adminSb = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY);
        await adminSb
          .from('user_profiles')
          .update({ token_version: ctx.tokenVersion + 1 })
          .eq('id', ctx.userId);
        await adminSb.auth.admin.signOut(ctx.userId, 'global');
      }
    }

    await recordSecurityEvent({
      eventType: 'SESSION_REVOKED',
      severity: 'INFO',
      userId: ctx.userId,
      email: ctx.email,
      organisationId: ctx.organisationId,
      ipAddress: ip,
      details: { scope: globalLogout ? 'global' : 'local' },
    });
  }

  const response = NextResponse.redirect(new URL('/login', req.url), 303);
  response.cookies.delete(PORTAL_COOKIE_NAME);
  response.cookies.delete(SUPABASE_ACCESS_COOKIE);
  return response;
}
