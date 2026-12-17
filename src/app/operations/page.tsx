'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  List,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Users,
  Wrench,
  LogOut,
} from 'lucide-react';
import { TafmLogo } from '@/components/brand/TafmLogo';

interface ControlCentreData {
  summary: {
    awaitingAllocationCount: number;
    engineersWorkingCount: number;
    criticalIncidentsCount: number;
    slaRisksCount: number;
    overduePpmCount: number;
    awaitingVerificationCount: number;
  };
  awaitingAllocation: Array<{
    id: string;
    wo_number: string;
    title: string;
    trade: string;
    priority: string;
    status: string;
    site?: { name?: string; region?: string };
  }>;
  criticalIncidents: Array<{
    id: string;
    wo_number: string;
    title: string;
    status: string;
    site?: { name?: string };
  }>;
  slaRisks: Array<{
    workOrderId: string;
    woNumber: string;
    title: string;
    breachStatus: string;
    countdownLabel: string;
  }>;
  overduePpm: Array<{
    id: string;
    title: string;
    trade: string;
    next_due_date: string;
    site?: { name?: string };
  }>;
  awaitingVerification: Array<{
    id: string;
    wo_number: string;
    title: string;
  }>;
  engineers: Array<{
    id: string;
    full_name: string;
    home_region: string;
    availability_status: string;
    trades: string[];
  }>;
  regionalWorkload: Record<string, number>;
  ppmSchedules: Array<{
    id: string;
    title: string;
    trade: string;
    frequency: string;
    sfg20_task_ref?: string;
    is_statutory: boolean;
    next_due_date: string;
    site?: { name?: string; region?: string };
  }>;
}

export default function OperationsControlCentrePage() {
  const [data, setData] = useState<ControlCentreData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [ppmView, setPpmView] = useState<'LIST' | 'CALENDAR' | 'SITE'>('LIST');
  const [generatingPpm, setGeneratingPpm] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/operations/control-centre', { cache: 'no-store' });
      if (res.status === 401 || res.status === 403) {
        const body = await res.json();
        setError(body.error || 'TAFM_ADMIN authentication required for Operations Control Centre.');
        setData(null);
      } else if (res.ok) {
        setData(await res.json());
      } else {
        setError('Unable to load Operations Control Centre.');
      }
    } catch {
      setError('Network error loading Operations Control Centre.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGeneratePpm = async () => {
    setGeneratingPpm(true);
    try {
      await fetch('/api/operations/ppm/generate', { method: 'POST' });
      await loadData();
    } finally {
      setGeneratingPpm(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#0B132B]">
      <div className="h-1 bg-[#FF7A00]" />
      <header className="border-b border-white/10 bg-[#0B132B] px-6 py-4 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <TafmLogo variant="dark" />
            </Link>
            <span className="rounded-[2px] border border-[#FF7A00]/40 bg-[#FF7A00]/15 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#FF7A00]">
              Operations Control Centre
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Link href="/admin/users" className="text-[#CBD2DE] hover:text-white">
              Users &amp; RBAC
            </Link>
            <Link href="/engineer" className="text-[#CBD2DE] hover:text-white">
              Engineer View
            </Link>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/15 px-2.5 py-1.5 text-[#CBD2DE] hover:border-[#FF7A00] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0B132B]/12 pb-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
              National Dispatch &amp; SLA Governance
            </p>
            <h1 className="mt-1 text-2xl font-extralight sm:text-3xl">
              TAFM Operational Control Centre
            </h1>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#0B132B]/20 bg-white px-3.5 py-2 text-xs hover:border-[#FF7A00]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Live State</span>
          </button>
        </div>

        {error ? (
          <div className="rounded-[4px] border border-rose-300 bg-rose-50 p-6 text-sm text-rose-900">
            <p className="font-medium">Access Restricted</p>
            <p className="mt-1 text-xs">{error}</p>
            <Link
              href="/login?redirect=/operations"
              className="mt-4 inline-block rounded-[2px] bg-[#0B132B] px-4 py-2 text-xs text-white"
            >
              Sign In as TAFM Administrator
            </Link>
          </div>
        ) : data ? (
          <>
            {/* 6 Operational KPI Tiles */}
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Awaiting Allocation', val: data.summary.awaitingAllocationCount, icon: Wrench },
                { label: 'Engineers Working', val: data.summary.engineersWorkingCount, icon: Users },
                { label: 'Critical Incidents', val: data.summary.criticalIncidentsCount, icon: ShieldAlert },
                { label: 'SLA Risks', val: data.summary.slaRisksCount, icon: Clock },
                { label: 'Overdue PPM', val: data.summary.overduePpmCount, icon: AlertTriangle },
                { label: 'Awaiting Verification', val: data.summary.awaitingVerificationCount, icon: CheckCircle2 },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="rounded-[4px] border border-[#0B132B]/12 bg-white p-4"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[#465066]">
                      <Icon className="h-3.5 w-3.5 text-[#FF7A00]" />
                      <span>{kpi.label}</span>
                    </div>
                    <p className="mt-2 text-2xl text-[#0B132B]">{kpi.val}</p>
                  </div>
                );
              })}
            </div>

            {/* Queues & Regional Workload */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6 lg:col-span-8">
                <h2 className="border-b border-[#0B132B]/10 pb-3 text-base text-[#0B132B]">
                  Jobs Awaiting Allocation ({data.awaitingAllocation.length})
                </h2>
                {data.awaitingAllocation.length === 0 ? (
                  <p className="py-6 text-xs text-[#465066]">
                    No unassigned work orders in queue. All live Supabase jobs are allocated.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-[#0B132B]/10 text-xs">
                    {data.awaitingAllocation.map((wo) => (
                      <div key={wo.id} className="flex items-center justify-between py-3">
                        <div>
                          <span className="font-mono text-[#FF7A00]">{wo.wo_number}</span> ·{' '}
                          <span className="text-[#465066]">{wo.priority}</span>
                          <p className="mt-0.5 text-sm text-[#0B132B]">{wo.title}</p>
                          <p className="text-[#465066]">
                            {wo.trade} · {wo.site?.name || 'Site'}
                          </p>
                        </div>
                        <span className="rounded-[2px] bg-[#F5F4F0] px-2.5 py-1 text-[#0B132B]">
                          {wo.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6 lg:col-span-4">
                <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
                  <MapPin className="h-4 w-4 text-[#FF7A00]" />
                  <h2 className="text-base text-[#0B132B]">Regional Workload</h2>
                </div>
                {Object.keys(data.regionalWorkload).length === 0 ? (
                  <p className="py-6 text-xs text-[#465066]">No active regional workload.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#0B132B]/10 text-xs">
                    {Object.entries(data.regionalWorkload).map(([region, count]) => (
                      <li key={region} className="flex justify-between py-2.5">
                        <span className="text-[#0B132B]">{region}</span>
                        <span className="font-mono text-[#FF7A00]">{count} active</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* PPM Scheduling Engine (List / Calendar / Site Views) */}
            <section className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B132B]/10 pb-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
                    Configurable PPM Scheduling Engine
                  </p>
                  <h2 className="mt-1 text-lg text-[#0B132B]">
                    Planned Preventative Maintenance ({data.ppmSchedules.length})
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-[2px] border border-[#0B132B]/15 p-0.5 text-xs">
                    {(['LIST', 'CALENDAR', 'SITE'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setPpmView(v)}
                        className={`inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1 ${
                          ppmView === v ? 'bg-[#0B132B] text-white' : 'text-[#465066]'
                        }`}
                      >
                        {v === 'CALENDAR' ? (
                          <Calendar className="h-3 w-3" />
                        ) : (
                          <List className="h-3 w-3" />
                        )}
                        <span>{v}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleGeneratePpm}
                    disabled={generatingPpm}
                    className="rounded-[2px] bg-[#FF7A00] px-3.5 py-1.5 text-xs text-[#0B132B] hover:bg-[#ff8c1a] disabled:opacity-50"
                  >
                    {generatingPpm ? 'Generating...' : 'Auto-Generate Due PPM Jobs'}
                  </button>
                </div>
              </div>

              {data.ppmSchedules.length === 0 ? (
                <p className="py-6 text-xs text-[#465066]">
                  No PPM schedules configured in Supabase yet.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#0B132B]/10 text-xs">
                  {data.ppmSchedules.map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-3">
                      <div>
                        <span className="font-mono text-[#FF7A00]">
                          {p.sfg20_task_ref || 'SFG20'}
                        </span>{' '}
                        · <span>{p.frequency}</span>{' '}
                        {p.is_statutory && (
                          <span className="rounded-[2px] bg-rose-100 px-1.5 py-0.5 text-[10px] text-rose-800">
                            STATUTORY
                          </span>
                        )}
                        <p className="mt-0.5 text-sm text-[#0B132B]">{p.title}</p>
                        <p className="text-[#465066]">
                          {p.trade} · {p.site?.name || 'Site'}
                        </p>
                      </div>
                      <span className="font-mono text-[#0B132B]">{p.next_due_date}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
