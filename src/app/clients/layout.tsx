import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getPortalSession } from '@/lib/portal/session';
import { PortalStoreProvider } from '@/components/clients/PortalStoreProvider';
import { PortalShell } from '@/components/clients/PortalShell';

export const metadata: Metadata = {
  title: { absolute: 'Client Portal — TAFM CAFM' },
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = 'force-dynamic';

export default async function ClientsLayout({ children }: { children: React.ReactNode }) {
  const session = await getPortalSession();

  if (!session) {
    redirect('/login?redirect=/clients');
  }

  if (session.platformRole === 'SUPPLIER_ADMIN') {
    redirect('/login?error=forbidden_client');
  }
  if (session.platformRole === 'ENGINEER') {
    redirect('/login?error=forbidden_client');
  }

  return (
    <PortalStoreProvider
      orgName={session.orgName}
      userName={session.name}
      isDemo={session.isDemo}
    >
      <PortalShell
        orgName={session.orgName}
        userName={session.name}
        siteScopeLabel={session.siteScopeLabel}
        isDemo={session.isDemo}
      >
        {children}
      </PortalShell>
    </PortalStoreProvider>
  );
}
