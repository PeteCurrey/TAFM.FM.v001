import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { isSupabaseAuthConfigured } from '@/lib/portal/session';
import { checkRateLimit, getClientIp } from '@/server/security/rate-limit';
import { recordSecurityEvent } from '@/server/security/audit-log';

const ResetSchema = z.object({
  email: z.string().trim().email(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`reset:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many reset requests. Please try again later.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = ResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();

    if (isSupabaseAuthConfigured()) {
      const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
      const supabase = createClient(url, anonKey);
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://tafm.co.uk';
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${siteUrl}/login`,
      });
    }

    await recordSecurityEvent({
      eventType: 'PASSWORD_RESET_REQUESTED',
      severity: 'INFO',
      email,
      ipAddress: ip,
    });

    // Always return generic success to prevent user enumeration
    return NextResponse.json({
      ok: true,
      message: 'If an active account exists for this email, a password reset link has been dispatched.',
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
