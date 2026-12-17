import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Shield, Users, KeyRound, Activity, ArrowLeft } from 'lucide-react';
import { getAuthenticatedContext } from '@/lib/portal/session';
import { hasPermission } from '@/server/security/rbac';
import { getRecentSecurityEvents } from '@/server/security/audit-log';
import { TafmLogo } from '@/components/brand/TafmLogo';

export const metadata: Metadata = {
  title: { absolute: 'User Administration — TAFM Security' },
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const ctx = await getAuthenticatedContext();

  if (!ctx) {
    redirect('/login?redirect=/admin/users');
  }

  if (ctx.isDemo || (!hasPermission(ctx, 'users:manage_global') && !hasPermission(ctx, 'users:manage_org'))) {
    redirect('/clients?error=forbidden_admin');
  }

  const events = getRecentSecurityEvents();

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#0B132B]">
      <div className="h-1 bg-[#FF7A00]" />
      <header className="border-b border-white/10 bg-[#0B132B] px-6 py-4 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <TafmLogo variant="dark" />
            <span className="rounded-[2px] border border-[#FF7A00]/40 bg-[#FF7A00]/15 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#FF7A00]">
              Identity &amp; RBAC Administration
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-[#CBD2DE]">
              {ctx.fullName} ({ctx.role})
            </span>
            <Link
              href="/clients"
              className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/15 px-3 py-1.5 text-white hover:border-[#FF7A00]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portal</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            Multi-Tenant Governance
          </p>
          <h1 className="mt-1 text-2xl font-extralight sm:text-3xl">
            Users, Memberships &amp; Security Events
          </h1>
          <p className="mt-1 text-sm text-[#465066]">
            Manage organisation invitations, role permissions, account suspension, and global
            session revocation for {ctx.organisationName}.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-5">
            <div className="flex items-center gap-2 text-xs text-[#465066]">
              <Users className="h-4 w-4 text-[#FF7A00]" />
              <span>Active Scope</span>
            </div>
            <p className="mt-2 text-lg text-[#0B132B]">{ctx.organisationName}</p>
            <p className="mt-0.5 text-xs text-[#465066]">Role: {ctx.role}</p>
          </div>

          <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-5">
            <div className="flex items-center gap-2 text-xs text-[#465066]">
              <Shield className="h-4 w-4 text-[#FF7A00]" />
              <span>Database Isolation</span>
            </div>
            <p className="mt-2 text-lg text-[#0B132B]">PostgreSQL RLS Enforced</p>
            <p className="mt-0.5 text-xs text-[#465066]">
              23 tables · Signed Storage URLs
            </p>
          </div>

          <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-5">
            <div className="flex items-center gap-2 text-xs text-[#465066]">
              <KeyRound className="h-4 w-4 text-[#FF7A00]" />
              <span>Session Security</span>
            </div>
            <p className="mt-2 text-lg text-[#0B132B]">HMAC-SHA256 + Supabase JWT</p>
            <p className="mt-0.5 text-xs text-[#465066]">
              Global revocation via token_version
            </p>
          </div>
        </div>

        <section className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-4">
            <Activity className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-lg text-[#0B132B]">Recent Security Events</h2>
          </div>
          {events.length === 0 ? (
            <p className="py-6 text-xs text-[#465066]">
              No security events recorded in this server process yet.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#0B132B]/10 text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                    <th className="py-2 pr-4">Timestamp</th>
                    <th className="py-2 pr-4">Event</th>
                    <th className="py-2 pr-4">Severity</th>
                    <th className="py-2 pr-4">Email / User</th>
                    <th className="py-2">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0B132B]/8">
                  {events.slice(0, 20).map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-2.5 pr-4 font-mono text-[11px] text-[#465066]">
                        {ev.createdAt}
                      </td>
                      <td className="py-2.5 pr-4 text-[#0B132B]">{ev.eventType}</td>
                      <td className="py-2.5 pr-4">{ev.severity}</td>
                      <td className="py-2.5 pr-4 text-[#465066]">{ev.email || ev.userId || '—'}</td>
                      <td className="py-2.5 font-mono text-[11px] text-[#465066]">
                        {ev.ipAddress || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
