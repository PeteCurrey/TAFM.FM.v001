'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';
import { PortfolioUkMap } from '@/components/clients/PortfolioUkMap';
import { INITIAL_PPM_TASKS } from '@/data/tafm-portal-data';
import {
  computeExecutiveKpis,
  type ReportingPeriod,
} from '@/server/clients/executive-intelligence';

export default function ClientOverviewPage() {
  const {
    orgName,
    sites,
    workOrders,
    complianceItems,
    quotes,
    setAiDrawerOpen,
  } = usePortalStore();

  const [period, setPeriod] = useState<ReportingPeriod>('30D');

  const kpis = computeExecutiveKpis({
    period,
    sites,
    workOrders,
    complianceItems,
    ppmTasks: INITIAL_PPM_TASKS,
    quotes,
  });

  const openJobs = workOrders.filter((w) => w.status !== 'COMPLETED');
  const pendingQuotes = quotes.filter((q) => q.status === 'PENDING_APPROVAL');
  const flaggedCompliance = complianceItems.filter((c) => c.status !== 'COMPLIANT');

  const attentionItems: Array<{
    id: string;
    tag: string;
    title: string;
    subtitle: string;
    href: string;
    urgent: boolean;
  }> = [];

  flaggedCompliance
    .filter((c) => c.status === 'OVERDUE')
    .forEach((c) => {
      attentionItems.push({
        id: c.id,
        tag: 'OVERDUE COMPLIANCE',
        title: `${c.title} — ${c.siteName}`,
        subtitle: `Regulation: ${c.regulation} · Due ${c.nextDueAt}`,
        href: '/clients/compliance',
        urgent: true,
      });
    });

  pendingQuotes.forEach((q) => {
    attentionItems.push({
      id: q.id,
      tag: 'QUOTE APPROVAL',
      title: `${q.quoteNumber}: ${q.title}`,
      subtitle: `${q.siteName} · £${q.amountGbp.toLocaleString('en-GB')} ex VAT`,
      href: '/clients/quotes',
      urgent: q.siteId === 'site-bhm-02',
    });
  });

  openJobs
    .filter((w) => w.status === 'AWAITING_ACCESS')
    .forEach((w) => {
      attentionItems.push({
        id: w.id,
        tag: 'ACCESS REQUIRED',
        title: `${w.number}: ${w.title}`,
        subtitle: `${w.siteName} · ${w.accessNotes || 'Confirm engineer access window'}`,
        href: '/clients/work-orders',
        urgent: false,
      });
    });

  return (
    <div className="space-y-10">
      {/* Executive Header & Period Selector */}
      <section className="flex flex-col justify-between gap-5 border-b border-[#0B132B]/12 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#FF7A00]">
            Executive Estate Intelligence · {kpis.reportingPeriodLabel}
          </p>
          <h1 className="mt-2 text-3xl font-extralight tracking-tight text-[#0B132B] sm:text-4xl">
            {orgName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#465066]">
            Unified property intelligence across {kpis.totalProperties} UK sites. All KPIs are
            calculated directly from authorised operational, compliance, and financial records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-[2px] border border-[#0B132B]/15 bg-white p-0.5 text-xs">
            {(['30D', '90D', 'YTD'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-[2px] px-3 py-1.5 transition-colors ${
                  period === p ? 'bg-[#0B132B] text-white' : 'text-[#465066] hover:text-[#0B132B]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAiDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-[2px] bg-[#0B132B] px-4 py-2 text-xs text-white transition-colors hover:bg-[#1C2541]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF7A00]" />
            <span>Ask TAFM AI</span>
          </button>

          <Link
            href="/clients/reports"
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#0B132B]/20 bg-white px-3.5 py-2 text-xs text-[#0B132B] hover:border-[#FF7A00]"
          >
            <span>Executive Reports</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
          </Link>
        </div>
      </section>

      {/* 10 Executive KPIs in a clean architectural grid */}
      <section aria-label="Portfolio Executive KPIs">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-[#0B132B]/12 bg-[#0B132B]/12 sm:grid-cols-5">
          {[
            {
              label: 'Portfolio Health',
              value: `${kpis.portfolioHealthScore}/100`,
              sub: `Grade ${kpis.portfolioHealthGrade}`,
              accent: true,
            },
            {
              label: 'Total Properties',
              value: String(kpis.totalProperties),
              sub: 'Active UK Sites',
            },
            {
              label: 'Open Work Orders',
              value: String(kpis.openWorkOrders),
              sub: 'Active Dispatch',
            },
            {
              label: 'Critical Incidents',
              value: String(kpis.criticalIncidents),
              sub: 'P1 Emergency',
              alert: kpis.criticalIncidents > 0,
            },
            {
              label: 'SLA Performance',
              value: `${kpis.slaPerformancePct}%`,
              sub: 'Target ≥ 95.0%',
            },
            {
              label: 'Compliance Position',
              value: `${kpis.compliancePositionPct}%`,
              sub: `${kpis.upcomingRenewalsCount} due/overdue`,
            },
            {
              label: 'PPM Completion',
              value: `${kpis.ppmCompletionPct}%`,
              sub: 'SFG20 Schedule',
            },
            {
              label: 'Outstanding Approvals',
              value: String(kpis.outstandingApprovalsCount),
              sub: `£${kpis.outstandingApprovalsGbp.toLocaleString('en-GB')}`,
            },
            {
              label: 'Maintenance Expenditure',
              value: `£${kpis.maintenanceExpenditureGbp.toLocaleString('en-GB')}`,
              sub: kpis.reportingPeriodLabel,
            },
            {
              label: 'Upcoming Renewals',
              value: String(kpis.upcomingRenewalsCount),
              sub: 'Statutory & Contracts',
            },
          ].map((tile) => (
            <div key={tile.label} className="bg-white p-5">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#465066]">{tile.label}</p>
              <p
                className={`mt-2 text-2xl font-extralight tracking-tight ${
                  tile.alert
                    ? 'text-rose-700'
                    : tile.accent
                    ? 'text-[#FF7A00]'
                    : 'text-[#0B132B]'
                }`}
              >
                {tile.value}
              </p>
              <p className="mt-1 text-[11px] text-[#8B96A7]">{tile.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive UK Portfolio Map */}
      {sites.length > 0 && <PortfolioUkMap sites={sites} />}

      {/* Needs Your Attention Queue */}
      <section className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
        <div className="flex items-center justify-between border-b border-[#0B132B]/10 pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#465066]">
              Governance &amp; Action Queue
            </p>
            <h2 className="mt-1 text-lg font-light text-[#0B132B]">Needs Your Attention</h2>
          </div>
          <span className="text-xs text-[#465066]">{attentionItems.length} items</span>
        </div>

        {attentionItems.length === 0 ? (
          <div className="flex items-center gap-3 py-6 text-sm text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
            <span>All approvals, access windows, and statutory obligations are up to date.</span>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#0B132B]/10">
            {attentionItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group flex flex-col justify-between gap-3 py-3.5 transition-colors hover:bg-[#F5F4F0]/60 sm:flex-row sm:items-center sm:px-2"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      item.urgent ? 'text-rose-600' : 'text-[#FF7A00]'
                    }`}
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-[2px] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.12em] ${
                          item.urgent
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-[#FF7A00]/15 text-[#B45309]'
                        }`}
                      >
                        {item.tag}
                      </span>
                      <p className="text-sm text-[#0B132B] group-hover:text-[#FF7A00]">
                        {item.title}
                      </p>
                    </div>
                    <p className="mt-0.5 text-xs text-[#465066]">{item.subtitle}</p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-[#465066] group-hover:text-[#0B132B]">
                  Review <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Active Work Orders Snapshot */}
      <section className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
        <div className="flex items-center justify-between border-b border-[#0B132B]/10 pb-4">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-lg font-light text-[#0B132B]">Active Work Orders &amp; SLAs</h2>
          </div>
          <Link
            href="/clients/work-orders"
            className="inline-flex items-center gap-1 text-xs text-[#0B132B] hover:text-[#FF7A00]"
          >
            <span>Manage All</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#0B132B]/10 text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                <th className="py-2.5 pr-4">Ticket</th>
                <th className="py-2.5 pr-4">Site</th>
                <th className="py-2.5 pr-4">Issue</th>
                <th className="py-2.5 pr-4">Priority</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B132B]/8">
              {workOrders.slice(0, 5).map((wo) => (
                <tr key={wo.id} className="hover:bg-[#F5F4F0]/60">
                  <td className="py-3 pr-4 font-mono text-[11px] text-[#0B132B]">{wo.number}</td>
                  <td className="py-3 pr-4 text-[#465066]">{wo.siteName}</td>
                  <td className="py-3 pr-4 text-[#0B132B]">{wo.title}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase ${
                        wo.priority === 'P1_EMERGENCY'
                          ? 'bg-rose-100 text-rose-800'
                          : wo.priority === 'P2_URGENT'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#F5F4F0] text-[#465066]'
                      }`}
                    >
                      {wo.priority.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-[#465066]">{wo.status.replace('_', ' ')}</td>
                  <td className="py-3 text-[#465066]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#FF7A00]" />
                      {wo.slaRemaining}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
