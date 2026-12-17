import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginGatewayClient } from '@/components/auth/LoginGatewayClient';
import { getPortalSession, getPostLoginDestination } from '@/lib/portal/session';

export const metadata: Metadata = {
  title: { absolute: 'Sign In — TAFM Platform' },
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; redirect?: string }>;
}) {
  const { error, redirect: redirectParam } = await searchParams;
  const session = await getPortalSession();

  if (session && !error) {
    redirect(getPostLoginDestination(session.role, session.platformRole, redirectParam));
  }

  return (
    <LoginGatewayClient errorCode={error ?? null} redirectParam={redirectParam ?? null} />
  );
}
