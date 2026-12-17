import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import {
  verifySessionToken,
  signSessionToken,
  type SignedSessionPayload,
} from '@/server/security/session-tokens';
import {
  hasPermission,
  type AuthContext,
  type Permission,
  type PlatformRole,
} from '@/server/security/rbac';

export type PortalRole = 'CLIENT' | 'SUPPLIER' | 'ENGINEER' | 'ADMIN';

export interface PortalSession {
  userId: string;
  name: string;
  email: string;
  role: PortalRole;
  platformRole: PlatformRole;
  orgId: string;
  orgName: string;
  orgType: 'CLIENT' | 'SUPPLIER' | 'INTERNAL';
  siteScopeLabel: string;
  scopedSiteIds: string[] | null;
  isDemo: boolean;
  signedInAt: string;
}

export const PORTAL_COOKIE_NAME = 'tafm_portal_session';
export const SUPABASE_ACCESS_COOKIE = 'tafm_sb_access';

export function isSupabaseAuthConfigured(): boolean {
  return Boolean(
    (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL) &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function mapGatewayRoleToPlatformRole(role: PortalRole): PlatformRole {
  if (role === 'ADMIN') return 'TAFM_ADMIN';
  if (role === 'SUPPLIER') return 'SUPPLIER_ADMIN';
  if (role === 'ENGINEER') return 'ENGINEER';
  return 'CLIENT_ADMIN';
}

export function buildDemoToken(role: PortalRole): { token: string; session: PortalSession } {
  const platformRole = mapGatewayRoleToPlatformRole(role);
  const orgType: 'CLIENT' | 'SUPPLIER' | 'INTERNAL' =
    role === 'SUPPLIER' ? 'SUPPLIER' : role === 'ENGINEER' ? 'INTERNAL' : 'CLIENT';

  const payload: Omit<SignedSessionPayload, 'iat' | 'exp'> =
    role === 'ADMIN'
      ? {
          sub: 'demo-adm-001',
          email: 'admin@tafm.co.uk',
          fullName: 'TAFM Website Administrator',
          orgId: 'org-tafm-internal',
          orgName: 'TAFM Website & Operations',
          orgType: 'INTERNAL',
          role: 'TAFM_ADMIN',
          scopedSiteIds: null,
          tokenVersion: 1,
          isDemo: true,
        }
      : role === 'SUPPLIER'
      ? {
          sub: 'demo-sup-001',
          email: 'dispatch@midlandshvac-demo.co.uk',
          fullName: 'Midlands HVAC Dispatch (Demo)',
          orgId: 'demo-org-supplier-01',
          orgName: 'Midlands HVAC & Mechanical Ltd (Demo)',
          orgType,
          role: platformRole,
          scopedSiteIds: null,
          tokenVersion: 1,
          isDemo: true,
        }
      : role === 'ENGINEER'
      ? {
          sub: 'demo-eng-001',
          email: 'm.henderson@tafm-demo.co.uk',
          fullName: 'Marcus Henderson (Demo)',
          orgId: 'demo-org-tafm-field',
          orgName: 'TAFM Field Engineering (Demo)',
          orgType,
          role: platformRole,
          scopedSiteIds: null,
          tokenVersion: 1,
          isDemo: true,
        }
      : {
          sub: 'demo-cli-001',
          email: 'eleanor.vance@meridian-demo.co.uk',
          fullName: 'Eleanor Vance (Demo)',
          orgId: 'demo-org-meridian-estates',
          orgName: 'Meridian Commercial Estates Ltd (Demo)',
          orgType,
          role: platformRole,
          scopedSiteIds: null,
          tokenVersion: 1,
          isDemo: true,
        };

  const token = signSessionToken(payload, 60 * 60 * 4);
  return {
    token,
    session: {
      userId: payload.sub,
      name: payload.fullName,
      email: payload.email,
      role,
      platformRole,
      orgId: payload.orgId,
      orgName: payload.orgName,
      orgType,
      siteScopeLabel: 'Demonstration Sandbox · Isolated from Production',
      scopedSiteIds: null,
      isDemo: true,
      signedInAt: new Date().toISOString(),
    },
  };
}

export async function getAuthenticatedContext(): Promise<AuthContext | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(PORTAL_COOKIE_NAME)?.value;
    if (!raw) return null;

    const verified = verifySessionToken(raw);
    if (!verified.valid) return null;
    const p = verified.payload;

    if (!p.isDemo && isSupabaseAuthConfigured()) {
      const sbToken = cookieStore.get(SUPABASE_ACCESS_COOKIE)?.value;
      const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
      if (!sbToken) return null;

      const supabase = createClient(url, anonKey);
      const { data, error } = await supabase.auth.getUser(sbToken);
      if (error || !data.user || data.user.id !== p.sub) {
        return null;
      }
    }

    return {
      userId: p.sub,
      email: p.email,
      fullName: p.fullName,
      organisationId: p.orgId,
      organisationName: p.orgName,
      orgType: p.orgType,
      role: p.role,
      scopedSiteIds: p.scopedSiteIds,
      isActive: true,
      isDemo: p.isDemo,
      tokenVersion: p.tokenVersion,
    };
  } catch {
    return null;
  }
}

export async function getPortalSession(): Promise<PortalSession | null> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return null;

  const gatewayRole: PortalRole =
    ctx.role === 'SUPPLIER_ADMIN'
      ? 'SUPPLIER'
      : ctx.role === 'ENGINEER'
      ? 'ENGINEER'
      : 'CLIENT';

  return {
    userId: ctx.userId,
    name: ctx.fullName,
    email: ctx.email,
    role: gatewayRole,
    platformRole: ctx.role,
    orgId: ctx.organisationId,
    orgName: ctx.organisationName,
    orgType: ctx.orgType,
    siteScopeLabel: ctx.isDemo
      ? 'Demonstration Sandbox · Isolated from Production'
      : ctx.scopedSiteIds && ctx.scopedSiteIds.length > 0
      ? `${ctx.scopedSiteIds.length} Scoped Properties`
      : 'Full Organisation Portfolio',
    scopedSiteIds: ctx.scopedSiteIds,
    isDemo: ctx.isDemo,
    signedInAt: new Date().toISOString(),
  };
}

export async function requireApiAuth(
  requiredPermission?: Permission,
  options?: { disallowDemo?: boolean }
): Promise<{ ok: true; ctx: AuthContext } | { ok: false; status: 401 | 403; error: string }> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    return { ok: false, status: 401, error: 'Authentication required. Session missing, expired, or revoked.' };
  }
  if (options?.disallowDemo && ctx.isDemo) {
    return { ok: false, status: 403, error: 'Demonstration sessions cannot access production administrative endpoints.' };
  }
  if (requiredPermission && !hasPermission(ctx, requiredPermission)) {
    return { ok: false, status: 403, error: `Forbidden: missing permission "${requiredPermission}".` };
  }
  return { ok: true, ctx };
}

export function getPostLoginDestination(
  role: PortalRole,
  platformRole?: PlatformRole,
  redirectParam?: string | null
): string {
  if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
    return redirectParam;
  }
  if (platformRole === 'TAFM_ADMIN') return '/admin';
  if (role === 'CLIENT') return '/clients';
  if (role === 'SUPPLIER') return '/supplier-portal';
  return '/engineer';
}
