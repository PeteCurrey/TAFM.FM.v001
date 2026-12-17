import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function getSupabaseHttpUrl(): string | null {
  const candidates = [
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_URL,
  ];
  for (const c of candidates) {
    const trimmed = c?.trim();
    if (trimmed && /^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
  }
  return null;
}

export function getSupabaseAnonKey(): string | null {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || null;
}

export function getSupabaseServiceKey(): string | null {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
}

export function getServiceSupabaseClient(): SupabaseClient | null {
  const url = getSupabaseHttpUrl();
  const key = getSupabaseServiceKey();
  if (!url || !key) return null;
  return createClient(url, key);
}
