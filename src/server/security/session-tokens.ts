import crypto from 'node:crypto';
import type { PlatformRole } from './rbac';

export interface SignedSessionPayload {
  sub: string;
  email: string;
  fullName: string;
  orgId: string;
  orgName: string;
  orgType: 'CLIENT' | 'SUPPLIER' | 'INTERNAL';
  role: PlatformRole;
  scopedSiteIds: string[] | null;
  tokenVersion: number;
  isDemo: boolean;
  iat: number;
  exp: number;
}

// Ephemeral fallback secret for local dev when TAFM_AUTH_SECRET is unset
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const configured = process.env.TAFM_AUTH_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('TAFM_AUTH_SECRET must be configured with at least 32 characters in production.');
  }
  return EPHEMERAL_DEV_SECRET;
}

// In-memory revocation store (minimum valid tokenVersion per userId + revoked user IDs)
const minTokenVersionByUser = new Map<string, number>();
const suspendedUsers = new Set<string>();

export function revokeUserSessions(userId: string, newMinVersion: number): void {
  const prev = minTokenVersionByUser.get(userId) ?? 1;
  minTokenVersionByUser.set(userId, Math.max(prev + 1, newMinVersion));
}

export function setUserSuspended(userId: string, suspended: boolean): void {
  if (suspended) {
    suspendedUsers.add(userId);
  } else {
    suspendedUsers.delete(userId);
  }
}

export function isUserSuspended(userId: string): boolean {
  return suspendedUsers.has(userId);
}

export function signSessionToken(
  payload: Omit<SignedSessionPayload, 'iat' | 'exp'>,
  ttlSeconds = 60 * 60 * 8
): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: SignedSessionPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  };
  const body = Buffer.from(JSON.stringify(fullPayload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(
  token: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): { valid: true; payload: SignedSessionPayload } | { valid: false; reason: 'MALFORMED' | 'INVALID_SIGNATURE' | 'EXPIRED' | 'REVOKED' | 'SUSPENDED' } {
  if (!token || !token.includes('.')) {
    return { valid: false, reason: 'MALFORMED' };
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return { valid: false, reason: 'MALFORMED' };
  }

  const [body, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(body)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf-8');
  const b = Buffer.from(expectedSig, 'utf-8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: 'INVALID_SIGNATURE' };
  }

  let parsed: SignedSessionPayload;
  try {
    parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as SignedSessionPayload;
  } catch {
    return { valid: false, reason: 'MALFORMED' };
  }

  if (!parsed || typeof parsed.exp !== 'number' || !parsed.sub || !parsed.role) {
    return { valid: false, reason: 'MALFORMED' };
  }

  if (parsed.exp <= nowSeconds) {
    return { valid: false, reason: 'EXPIRED' };
  }

  if (suspendedUsers.has(parsed.sub)) {
    return { valid: false, reason: 'SUSPENDED' };
  }

  const minVersion = minTokenVersionByUser.get(parsed.sub) ?? 1;
  if ((parsed.tokenVersion ?? 1) < minVersion) {
    return { valid: false, reason: 'REVOKED' };
  }

  return { valid: true, payload: parsed };
}
