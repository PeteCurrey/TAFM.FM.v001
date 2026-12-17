'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  CheckCircle2,
  FileSpreadsheet,
  LogOut,
  MessageSquare,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { TafmLogo } from '@/components/brand/TafmLogo';

interface SupplierOverviewData {
  source: string;
  profile: {
    company_name: string;
    primary_trades: string[];
    geographic_coverage: string[];
    accreditations: string[];
    onboarding_status: string;
    insurance_provider?: string;
    insurance_policy_no?: string;
    insurance_expiry?: string;
    insurance_verified: boolean;
  };
  operatives: Array<{
    id: string;
    full_name: string;
    email: string;
    phone?: string;
    trade_specialisms: string[];
    availability_status: string;
  }>;
  contracts: Array<{
    id: string;
    contract_ref: string;
    title: string;
    start_date: string;
    end_date?: string;
    status: string;
  }>;
  workOrders: Array<{
    id: string;
    wo_number: string;
    title: string;
    trade: string;
    priority: string;
    status: string;
    site_name: string;
    appointment_at?: string;
  }>;
  purchaseOrders: Array<{
    id: string;
    po_number: string;
    title: string;
    committed_gbp: number;
    status: string;
  }>;
  invoices: Array<{
    id: string;
    invoice_number: string;
    gross_gbp: number;
    due_date: string;
    payment_status: string;
  }>;
}

type SupplierTab = 'OVERVIEW' | 'WORK_ORDERS' | 'ADMIN' | 'COMMERCIAL' | 'COMPLIANCE' | 'COMMS';

export default function SupplierPortalPage() {
  const [data, setData] = useState<SupplierOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<SupplierTab>('OVERVIEW');
  const [comms, setComms] = useState<Array<{ id: string; senderName: string; message: string; createdAt: string }>>([]);

  // Add operative form
  const [opName, setOpName] = useState('');
  const [opEmail, setOpEmail] = useState('');
  const [opTrade, setOpTrade] = useState('HVAC & Refrigeration');

  const loadAll = async () => {
    const res = await fetch('/api/supplier-portal/overview', { cache: 'no-store' });
    if (!res.ok) {
      const body = await res.json();
      setError(body.error || 'Supplier Portal authentication required.');
      return;
    }
    setData(await res.json());

    const commRes = await fetch('/api/ecosystem/communications', { cache: 'no-store' });
    if (commRes.ok) {
      const commBody = await commRes.json();
      setComms(commBody.messages ?? []);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddOperative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opName.trim() || !opEmail.trim() || !data) return;
    if (data.source === 'DEMONSTRATION') {
      setData({
        ...data,
        operatives: [
          ...data.operatives,
          {
            id: `op-${Date.now()}`,
            full_name: opName.trim(),
            email: opEmail.trim(),
            trade_specialisms: [opTrade],
            availability_status: 'AVAILABLE',
          },
        ],
      });
      setOpName('');
      setOpEmail('');
      return;
    }

    const res = await fetch('/api/supplier-portal/overview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'ADD_OPERATIVE',
        fullName: opName.trim(),
        email: opEmail.trim(),
        tradeSpecialisms: [opTrade],
      }),
    });
    if (res.ok) {
      setOpName('');
      setOpEmail('');
      await loadAll();
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#0B132B]">
      {data?.source === 'DEMONSTRATION' && (
        <div className="bg-[#FF7A00] px-4 py-1.5 text-center text-[11px] uppercase tracking-[0.14em] text-[#0B132B]">
          Demonstration Supplier Sandbox · Isolated from Production
        </div>
      )}
      <div className="h-1 bg-[#FF7A00]" />

      <header className="border-b border-white/10 bg-[#0B132B] px-6 py-4 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <TafmLogo variant="dark" />
            </Link>
            <span className="rounded-[2px] border border-[#FF7A00]/40 bg-[#FF7A00]/15 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#FF7A00]">
              Supplier Partner Portal
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="hidden text-[#CBD2DE] sm:inline">
              {data?.profile.company_name || 'Partner Organisation'}
            </span>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/15 px-3 py-1.5 text-[#CBD2DE] hover:border-[#FF7A00] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        {error ? (
          <div className="rounded-[4px] border border-rose-300 bg-rose-50 p-6 text-xs text-rose-900">
            <p className="font-medium">Supplier Portal Access Restricted</p>
            <p className="mt-1">{error}</p>
            <Link
              href="/login?redirect=/supplier-portal"
              className="mt-4 inline-block rounded-[2px] bg-[#0B132B] px-4 py-2 text-white"
            >
              Sign In as Supplier
            </Link>
          </div>
        ) : data ? (
          <>
            {/* Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0B132B]/12 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
                  Onboarding Status: {data.profile.onboarding_status}
                </p>
                <h1 className="mt-1 text-2xl font-extralight sm:text-3xl">
                  {data.profile.company_name}
                </h1>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs">
                {(
                  [
                    { id: 'OVERVIEW', label: 'Overview' },
                    { id: 'WORK_ORDERS', label: `Work Orders (${data.workOrders.length})` },
                    { id: 'COMMERCIAL', label: 'Contracts, POs & Invoices' },
                    { id: 'COMPLIANCE', label: 'Insurance & Compliance' },
                    { id: 'ADMIN', label: `Supplier Admin (${data.operatives.length})` },
                    { id: 'COMMS', label: `Communications (${comms.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`rounded-[2px] border px-3 py-1.5 ${
                      tab === t.id
                        ? 'border-[#0B132B] bg-[#0B132B] text-white'
                        : 'border-[#0B132B]/15 bg-white text-[#465066] hover:border-[#FF7A00]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {tab === 'OVERVIEW' && (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-5">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                    Assigned Work Orders
                  </p>
                  <p className="mt-2 text-2xl text-[#0B132B]">{data.workOrders.length}</p>
                </div>
                <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-5">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                    Active Contracts
                  </p>
                  <p className="mt-2 text-2xl text-[#0B132B]">{data.contracts.length}</p>
                </div>
                <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-5">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                    Registered Operatives
                  </p>
                  <p className="mt-2 text-2xl text-[#0B132B]">{data.operatives.length}</p>
                </div>
                <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-5">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                    Insurance Verification
                  </p>
                  <p className="mt-2 text-lg text-emerald-700">
                    {data.profile.insurance_verified ? 'Verified ✓' : 'Pending Review'}
                  </p>
                </div>
              </div>
            )}

            {tab === 'WORK_ORDERS' && (
              <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
                <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
                  <Wrench className="h-4 w-4 text-[#FF7A00]" />
                  <h2 className="text-base text-[#0B132B]">Assigned Work Orders</h2>
                </div>
                <div className="mt-4 divide-y divide-[#0B132B]/10 text-xs">
                  {data.workOrders.map((wo) => (
                    <div key={wo.id} className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                      <div>
                        <span className="font-mono text-[#FF7A00]">{wo.wo_number}</span> · {wo.priority}
                        <p className="mt-0.5 text-sm text-[#0B132B]">{wo.title}</p>
                        <p className="text-[#465066]">
                          {wo.site_name} · {wo.trade}
                        </p>
                      </div>
                      <span className="rounded-[2px] bg-[#F5F4F0] px-2.5 py-1 text-[#0B132B]">
                        {wo.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'COMMERCIAL' && (
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
                  <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
                    <Briefcase className="h-4 w-4 text-[#FF7A00]" />
                    <h2 className="text-base">Assigned Contracts ({data.contracts.length})</h2>
                  </div>
                  <div className="mt-3 divide-y divide-[#0B132B]/10 text-xs">
                    {data.contracts.map((c) => (
                      <div key={c.id} className="py-3">
                        <span className="font-mono text-[#FF7A00]">{c.contract_ref}</span>
                        <p className="mt-0.5 text-sm text-[#0B132B]">{c.title}</p>
                        <p className="text-[#465066]">
                          {c.start_date} → {c.end_date || 'Rolling'} ({c.status})
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
                  <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
                    <FileSpreadsheet className="h-4 w-4 text-[#FF7A00]" />
                    <h2 className="text-base">
                      Purchase Orders ({data.purchaseOrders.length}) &amp; Invoices ({data.invoices.length})
                    </h2>
                  </div>
                  <div className="mt-3 divide-y divide-[#0B132B]/10 text-xs">
                    {data.purchaseOrders.map((po) => (
                      <div key={po.id} className="flex justify-between py-3">
                        <div>
                          <span className="font-mono text-[#FF7A00]">{po.po_number}</span>
                          <p className="text-[#0B132B]">{po.title}</p>
                        </div>
                        <span>£{Number(po.committed_gbp).toLocaleString('en-GB')} ({po.status})</span>
                      </div>
                    ))}
                    {data.invoices.map((inv) => (
                      <div key={inv.id} className="flex justify-between py-3">
                        <div>
                          <span className="font-mono text-[#0B132B]">{inv.invoice_number}</span>
                          <p className="text-[#465066]">Due {inv.due_date}</p>
                        </div>
                        <span>£{Number(inv.gross_gbp).toLocaleString('en-GB')} ({inv.payment_status})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'COMPLIANCE' && (
              <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6 text-xs">
                <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
                  <ShieldCheck className="h-4 w-4 text-[#FF7A00]" />
                  <h2 className="text-base text-[#0B132B]">Insurance &amp; Accreditations</h2>
                </div>
                <dl className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div>
                    <dt className="text-[#465066]">Insurance Provider</dt>
                    <dd className="mt-1 text-sm text-[#0B132B]">
                      {data.profile.insurance_provider || 'Not recorded'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#465066]">Policy Number</dt>
                    <dd className="mt-1 font-mono text-sm text-[#0B132B]">
                      {data.profile.insurance_policy_no || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#465066]">Expiry Date</dt>
                    <dd className="mt-1 text-sm text-[#0B132B]">
                      {data.profile.insurance_expiry || '—'}
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 flex flex-wrap gap-2">
                  {data.profile.accreditations.map((acc) => (
                    <span
                      key={acc}
                      className="inline-flex items-center gap-1 rounded-[2px] bg-emerald-50 px-2.5 py-1 text-emerald-800"
                    >
                      <CheckCircle2 className="h-3 w-3" /> {acc}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {tab === 'ADMIN' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6 lg:col-span-7">
                  <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
                    <Users className="h-4 w-4 text-[#FF7A00]" />
                    <h2 className="text-base">Operatives &amp; Engineers ({data.operatives.length})</h2>
                  </div>
                  <div className="mt-3 divide-y divide-[#0B132B]/10 text-xs">
                    {data.operatives.map((op) => (
                      <div key={op.id} className="flex items-center justify-between py-3">
                        <div>
                          <p className="text-sm text-[#0B132B]">{op.full_name}</p>
                          <p className="text-[#465066]">
                            {op.email} · {op.trade_specialisms.join(', ')}
                          </p>
                        </div>
                        <span className="rounded-[2px] bg-[#F5F4F0] px-2 py-0.5 text-[#0B132B]">
                          {op.availability_status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleAddOperative}
                  className="space-y-3 rounded-[4px] border border-[#0B132B]/12 bg-white p-6 text-xs lg:col-span-5"
                >
                  <h3 className="text-base text-[#0B132B]">Register Supplier Operative</h3>
                  <input
                    type="text"
                    required
                    value={opName}
                    onChange={(e) => setOpName(e.target.value)}
                    placeholder="Full Name"
                    className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-3"
                  />
                  <input
                    type="email"
                    required
                    value={opEmail}
                    onChange={(e) => setOpEmail(e.target.value)}
                    placeholder="Email Address"
                    className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-3"
                  />
                  <input
                    type="text"
                    required
                    value={opTrade}
                    onChange={(e) => setOpTrade(e.target.value)}
                    placeholder="Primary Trade"
                    className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-3"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-[2px] bg-[#FF7A00] py-2 text-[#0B132B] hover:bg-[#ff8c1a]"
                  >
                    Add Operative
                  </button>
                </form>
              </div>
            )}

            {tab === 'COMMS' && (
              <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6 text-xs">
                <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
                  <MessageSquare className="h-4 w-4 text-[#FF7A00]" />
                  <h2 className="text-base">TAFM &amp; Supplier Correspondence</h2>
                </div>
                <div className="mt-4 divide-y divide-[#0B132B]/10">
                  {comms.map((m) => (
                    <div key={m.id} className="py-3">
                      <p className="text-[#465066]">
                        <strong>{m.senderName}</strong> · {String(m.createdAt).slice(0, 16)}
                      </p>
                      <p className="mt-1 text-sm text-[#0B132B]">{m.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="text-xs text-[#465066]">Loading Supplier Partner Portal...</p>
        )}
      </main>
    </div>
  );
}
