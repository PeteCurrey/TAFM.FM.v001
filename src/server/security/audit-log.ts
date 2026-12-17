import { createClient } from '@supabase/supabase-js';

export interface SecurityEventInput {
  eventType:
    | 'LOGIN_SUCCESS'
    | 'LOGIN_FAILED'
    | 'DEMO_LOGIN'
    | 'SESSION_REVOKED'
    | 'ACCESS_DENIED'
    | 'RATE_LIMITED'
    | 'PASSWORD_RESET_REQUESTED'
    | 'USER_INVITED'
    | 'USER_STATUS_CHANGED';
  severity: 'INFO' | 'WARN' | 'CRITICAL';
  userId?: string | null;
  email?: string | null;
  organisationId?: string | null;
  ipAddress?: string | null;
  details?: Record<string, unknown>;
}

const recentSecurityEvents: Array<SecurityEventInput & { id: string; createdAt: string }> = [];

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function recordSecurityEvent(input: SecurityEventInput): Promise<void> {
  const entry = {
    id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    ...input,
  };
  recentSecurityEvents.unshift(entry);
  if (recentSecurityEvents.length > 100) {
    recentSecurityEvents.pop();
  }

  const supabase = getServiceSupabase();
  if (supabase) {
    try {
      await supabase.from('security_events').insert({
        event_type: input.eventType,
        severity: input.severity,
        user_id: input.userId ?? null,
        email: input.email ?? null,
        organisation_id: input.organisationId ?? null,
        ip_address: input.ipAddress ?? null,
        details: input.details ?? {},
      });
    } catch {
      // Do not crash request path on telemetry write failure
    }
  }
}

export function getRecentSecurityEvents() {
  return recentSecurityEvents;
}

export async function recordAuditLog(params: {
  organisationId?: string | null;
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}): Promise<void> {
  const supabase = getServiceSupabase();
  if (supabase) {
    try {
      await supabase.from('audit_logs').insert({
        organisation_id: params.organisationId ?? null,
        actor_id: params.actorId ?? null,
        action: params.action,
        entity_type: params.entityType,
        entity_id: params.entityId,
        metadata: params.metadata ?? {},
        ip_address: params.ipAddress ?? null,
      });
    } catch {
      // Non-blocking audit fallback
    }
  }
}
