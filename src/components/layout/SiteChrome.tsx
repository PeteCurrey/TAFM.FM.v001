'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';

export function SiteChrome({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const pathname = usePathname();
  const isPortalOrAuth =
    pathname === '/login' ||
    pathname.startsWith('/login/') ||
    pathname === '/forgot-password' ||
    pathname === '/clients' ||
    pathname.startsWith('/clients/') ||
    pathname === '/operations' ||
    pathname.startsWith('/operations/') ||
    pathname === '/engineer' ||
    pathname.startsWith('/engineer/') ||
    pathname === '/supplier-portal' ||
    pathname.startsWith('/supplier-portal/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/');

  if (isPortalOrAuth) {
    return (
      <main id="main" tabIndex={-1} className="min-h-screen">
        {children}
      </main>
    );
  }

  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      {footer}
    </>
  );
}
