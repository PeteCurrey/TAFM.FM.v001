import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAuthenticatedContext } from '@/lib/portal/session';
import WebsiteAdminDashboardClient from '@/components/admin/WebsiteAdminDashboardClient';

export const metadata: Metadata = {
  title: { absolute: 'Website Admin & Lead Inbox — TAFM' },
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const ctx = await getAuthenticatedContext();

  if (!ctx) {
    redirect('/admin/login');
  }

  if (ctx.role !== 'TAFM_ADMIN') {
    redirect('/admin/login?error=forbidden_admin');
  }

  return <WebsiteAdminDashboardClient />;
}
