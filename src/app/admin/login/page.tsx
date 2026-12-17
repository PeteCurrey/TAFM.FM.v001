import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { getAuthenticatedContext } from '@/lib/portal/session';
import { TafmLogo } from '@/components/brand/TafmLogo';

export const metadata: Metadata = {
  title: { absolute: 'Website Admin Sign In — TAFM' },
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const ctx = await getAuthenticatedContext();
  if (ctx && ctx.role === 'TAFM_ADMIN' && !error) {
    redirect('/admin');
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#070D1F] px-4 py-12 text-[#F4F5F7]">
      <div className="w-full max-w-[420px] overflow-hidden rounded-[4px] border border-white/15 bg-[#1C2541] shadow-2xl">
        <div className="border-b border-white/10 px-7 py-6">
          <div className="flex items-center justify-between">
            <TafmLogo variant="dark" />
            <Link href="/" className="text-xs text-[#CBD2DE] hover:text-[#FF7A00]">
              ← Website
            </Link>
          </div>
          <p className="mt-4 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Website Administration
          </p>
          <h1 className="mt-1 text-2xl font-extralight text-white">TAFM Admin Dashboard</h1>
        </div>

        <form action="/api/auth/login" method="post" className="space-y-4 px-7 py-6">
          <input type="hidden" name="role_hint" value="ADMIN" />
          <input type="hidden" name="redirect" value="/admin" />

          {error && (
            <div className="rounded-[2px] border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              Authentication failed ({error}).
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[10.5px] uppercase tracking-[0.14em] text-[#CBD2DE]/70">
              Administrator Email
            </label>
            <input
              name="email"
              type="email"
              required
              placeholder="admin@tafm.co.uk"
              className="w-full rounded-[2px] border border-white/15 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[10.5px] uppercase tracking-[0.14em] text-[#CBD2DE]/70">
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              placeholder="••••••••••••"
              className="w-full rounded-[2px] border border-white/15 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#FF7A00] py-2.5 text-sm text-[#0B132B] hover:bg-[#ff8c1a]"
          >
            <span>Sign In to Admin Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
