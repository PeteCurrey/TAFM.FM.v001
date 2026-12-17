'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Wrench,
  ShieldCheck,
  Database,
  FileCheck2,
  Briefcase,
  MessageSquare,
  BarChart3,
  Settings2,
  Sparkles,
  Plus,
  LogOut,
  ArrowUpRight,
} from 'lucide-react';
import { TafmLogo } from '@/components/brand/TafmLogo';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';
import { AiCopilotDrawer } from '@/components/clients/AiCopilotDrawer';

const NAV_ITEMS = [
  { label: 'Overview', href: '/clients', icon: LayoutDashboard },
  { label: 'Sites & 360°', href: '/clients/sites', icon: Building2 },
  { label: 'Jobs & SLAs', href: '/clients/work-orders', icon: Wrench },
  { label: 'Compliance Radar', href: '/clients/compliance', icon: ShieldCheck },
  { label: 'Asset Register', href: '/clients/assets', icon: Database },
  { label: 'Quotes & Approvals', href: '/clients/quotes', icon: FileCheck2 },
  { label: 'Commercial & Finance', href: '/clients/commercial', icon: Briefcase },
  { label: 'Communications', href: '/clients/communications', icon: MessageSquare },
  { label: 'Reports', href: '/clients/reports', icon: BarChart3 },
  { label: 'Settings', href: '/clients/settings', icon: Settings2 },
];

export function PortalShell({
  children,
  orgName,
  userName,
  siteScopeLabel,
  isDemo = false,
}: {
  children: React.ReactNode;
  orgName: string;
  userName: string;
  siteScopeLabel: string;
  isDemo?: boolean;
}) {
  const pathname = usePathname();
  const { setAiDrawerOpen, workOrders, quotes } = usePortalStore();

  const openJobsCount = workOrders.filter((w) => w.status !== 'COMPLETED').length;
  const pendingQuotesCount = quotes.filter((q) => q.status === 'PENDING_APPROVAL').length;

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#0B132B]">
      {/* Isolated Demonstration Environment Banner */}
      {isDemo && (
        <div className="border-b border-[#FF7A00]/40 bg-[#FF7A00] px-4 py-1.5 text-center text-[11px] uppercase tracking-[0.14em] text-[#0B132B]">
          Demonstration Environment · Sample Portfolio Data · Isolated from Production Records
        </div>
      )}

      {/* TAFM Brand Orange Top Bar */}
      <div className="h-1 bg-[#FF7A00]" />

      {/* Sticky Portal Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B132B] text-[#F4F5F7]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link href="/clients" className="shrink-0">
              <TafmLogo variant="dark" />
            </Link>
            <span className="rounded-[2px] border border-[#FF7A00]/40 bg-[#FF7A00]/15 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#FF7A00]">
              CAFM Portal
            </span>
            <span className="hidden max-w-[220px] truncate rounded-[2px] border border-white/12 bg-white/5 px-2.5 py-0.5 text-xs text-[#CBD2DE] md:inline-block">
              {orgName}
            </span>
            <span className="hidden text-[11px] text-[#8B96A7] xl:inline-block">
              {siteScopeLabel}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setAiDrawerOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-[2px] border border-[#FF7A00]/50 bg-[#FF7A00]/12 px-3 text-xs text-white transition-colors hover:bg-[#FF7A00] hover:text-[#0B132B]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FF7A00] group-hover:text-[#0B132B]" />
              <span className="hidden sm:inline">Ask TAFM AI</span>
            </button>

            <Link
              href="/clients/log-a-job"
              className="inline-flex h-9 items-center gap-1.5 rounded-[2px] bg-[#FF7A00] px-3.5 text-xs text-[#0B132B] transition-colors hover:bg-[#ff8c1a]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log a Job</span>
            </Link>

            <Link
              href="/lobby"
              className="hidden h-9 items-center gap-1 rounded-[2px] border border-white/15 px-2.5 text-xs text-[#CBD2DE] transition-colors hover:border-white/30 hover:text-white lg:inline-flex"
            >
              <span>The Lobby</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>

            <span className="hidden text-xs text-[#8B96A7] md:inline">{userName}</span>

            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-white/15 px-2.5 text-xs text-[#CBD2DE] transition-colors hover:border-rose-400/50 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </form>
          </div>
        </div>

        {/* Sub-navigation Rail */}
        <nav
          aria-label="Client portal navigation"
          className="border-t border-white/10 bg-[#070D1F]"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/clients'
                  ? pathname === '/clients'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-xs tracking-[0.04em] transition-colors ${
                    isActive
                      ? 'border-[#FF7A00] text-white'
                      : 'border-transparent text-[#8B96A7] hover:text-[#CBD2DE]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#FF7A00]' : ''}`} />
                  <span>{item.label}</span>
                  {item.href === '/clients/work-orders' && openJobsCount > 0 && (
                    <span className="rounded-full bg-white/10 px-1.5 py-0.2 text-[10px] text-[#CBD2DE]">
                      {openJobsCount}
                    </span>
                  )}
                  {item.href === '/clients/quotes' && pendingQuotesCount > 0 && (
                    <span className="rounded-full bg-[#FF7A00]/20 px-1.5 py-0.2 text-[10px] text-[#FF7A00]">
                      {pendingQuotesCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">{children}</div>

      {/* Global AI Copilot Drawer */}
      <AiCopilotDrawer />
    </div>
  );
}
