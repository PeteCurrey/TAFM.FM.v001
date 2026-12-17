'use client';

import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  FileSpreadsheet,
  PoundSterling,
  Receipt,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import type { FinancialIntelligenceReport } from '@/server/commercial/commercial-engine';

interface CommercialOverviewResponse {
  source: string;
  contracts: Array<{
    id: string;
    contract_ref: string;
    title: string;
    start_date: string;
    end_date?: string;
    pricing_structure: string;
    annual_value_gbp: number;
    budget_gbp: number;
    status: string;
  }>;
  purchaseOrders: Array<{
    id: string;
    po_number: string;
    title: string;
    committed_gbp: number;
    status: string;
    invoice_matched: boolean;
  }>;
  invoices: Array<{
    id: string;
    invoice_number: string;
    net_gbp: number;
    vat_gbp: number;
    gross_gbp: number;
    due_date: string;
    payment_status: string;
  }>;
  approvalLogs: Array<{
    id: string;
    entity_type: string;
    decision: string;
    amount_gbp: number;
    authority_used: string;
    approved_by_name: string;
    created_at: string;
  }>;
  financialIntelligence: FinancialIntelligenceReport;
  paymentNotice: string;
}

export default function ClientCommercialPage() {
  const [data, setData] = useState<CommercialOverviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'FINANCE' | 'CONTRACTS' | 'POS' | 'INVOICES' | 'APPROVALS'>('FINANCE');

  useEffect(() => {
    fetch('/api/commercial/overview', { cache: 'no-store' })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) {
          setError(body.error || 'Access restricted.');
        } else {
          setData(body);
        }
      })
      .catch(() => setError('Unable to load commercial data.'));
  }, []);

  if (error) {
    return (
      <div className="rounded-[4px] border border-rose-300 bg-rose-50 p-6 text-xs text-rose-900">
        <p className="font-medium">Commercial Access Restricted</p>
        <p className="mt-1">{error}</p>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-xs text-[#465066]">Loading commercial intelligence...</div>;
  }

  const fi = data.financialIntelligence;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0B132B]/12 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            Commercial &amp; Financial Governance
          </p>
          <h1 className="mt-1 text-2xl font-extralight text-[#0B132B] sm:text-3xl">
            Contracts, POs, Invoices &amp; Financial Intelligence
          </h1>
          <p className="mt-1 text-xs text-[#465066]">
            All figures are computed directly from validated Supabase source records. Source:{' '}
            <strong className="text-[#0B132B]">{data.source}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'FINANCE', label: 'Financial Intelligence' },
              { id: 'CONTRACTS', label: `Contracts (${data.contracts.length})` },
              { id: 'POS', label: `Purchase Orders (${data.purchaseOrders.length})` },
              { id: 'INVOICES', label: `Invoices (${data.invoices.length})` },
              { id: 'APPROVALS', label: `Approval Ledger (${data.approvalLogs.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-[2px] border px-3 py-1.5 text-xs transition-colors ${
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

      {tab === 'FINANCE' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: 'Contract Revenue', val: fi.contractRevenueGbp },
              { label: 'Operating Expenditure', val: fi.operatingExpenditureGbp },
              { label: 'Reactive Costs', val: fi.reactiveCostsGbp },
              { label: 'PPM Costs', val: fi.ppmCostsGbp },
              { label: 'Supplier Expenditure', val: fi.supplierExpenditureGbp },
              { label: 'Committed POs', val: fi.committedPoGbp },
              { label: 'Outstanding Quotes', val: fi.outstandingQuotationsGbp },
              { label: 'Contract Profitability', val: fi.contractProfitabilityGbp },
            ].map((m) => (
              <div key={m.label} className="rounded-[4px] border border-[#0B132B]/12 bg-white p-4">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">{m.label}</p>
                <p className="mt-1.5 text-xl text-[#0B132B]">
                  £{m.val.toLocaleString('en-GB', { minimumFractionDigits: 2 })}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
            <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
              <PoundSterling className="h-4 w-4 text-[#FF7A00]" />
              <h2 className="text-base text-[#0B132B]">Cost per Site &amp; Cost per Sq Ft</h2>
            </div>
            {fi.costBySite.length === 0 ? (
              <p className="py-5 text-xs text-[#465066]">
                No validated site expenditure records found in Supabase yet.
              </p>
            ) : (
              <table className="mt-3 w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#0B132B]/10 text-[10px] uppercase text-[#465066]">
                    <th className="py-2">Site</th>
                    <th className="py-2">GIA (sq ft)</th>
                    <th className="py-2">Total Spend</th>
                    <th className="py-2">Cost / sq ft</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0B132B]/8">
                  {fi.costBySite.map((s) => (
                    <tr key={s.siteId}>
                      <td className="py-2.5 text-[#0B132B]">{s.siteName}</td>
                      <td className="py-2.5 text-[#465066]">
                        {s.floorAreaSqFt > 0 ? s.floorAreaSqFt.toLocaleString('en-GB') : 'N/A'}
                      </td>
                      <td className="py-2.5 text-[#0B132B]">
                        £{s.totalSpendGbp.toLocaleString('en-GB')}
                      </td>
                      <td className="py-2.5 font-mono text-[#0B132B]">
                        {s.costPerSqFtGbp !== null ? `£${s.costPerSqFtGbp.toFixed(2)}` : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {tab === 'CONTRACTS' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
            <Briefcase className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-base text-[#0B132B]">Client Agreements &amp; Contracts</h2>
          </div>
          {data.contracts.length === 0 ? (
            <p className="py-6 text-xs text-[#465066]">No contracts provisioned in Supabase yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#0B132B]/10 text-xs">
              {data.contracts.map((c) => (
                <div key={c.id} className="flex items-center justify-between py-3.5">
                  <div>
                    <span className="font-mono text-[#FF7A00]">{c.contract_ref}</span> ·{' '}
                    <span>{c.pricing_structure}</span>
                    <p className="mt-0.5 text-sm text-[#0B132B]">{c.title}</p>
                    <p className="text-[#465066]">
                      Term: {c.start_date} → {c.end_date || 'Rolling'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-[#0B132B]">
                      £{Number(c.annual_value_gbp).toLocaleString('en-GB')}/yr
                    </p>
                    <p className="text-[#465066]">{c.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'POS' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
            <FileSpreadsheet className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-base text-[#0B132B]">Purchase Orders &amp; Commitments</h2>
          </div>
          {data.purchaseOrders.length === 0 ? (
            <p className="py-6 text-xs text-[#465066]">No purchase orders recorded yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#0B132B]/10 text-xs">
              {data.purchaseOrders.map((po) => (
                <div key={po.id} className="flex items-center justify-between py-3.5">
                  <div>
                    <span className="font-mono text-[#FF7A00]">{po.po_number}</span>
                    <p className="mt-0.5 text-sm text-[#0B132B]">{po.title}</p>
                    <p className="text-[#465066]">
                      Invoice Matched: {po.invoice_matched ? 'Yes' : 'Pending'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-[#0B132B]">
                      £{Number(po.committed_gbp).toLocaleString('en-GB')}
                    </p>
                    <p className="text-[#465066]">{po.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'INVOICES' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-[4px] border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{data.paymentNotice}</span>
          </div>
          <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
            <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
              <Receipt className="h-4 w-4 text-[#FF7A00]" />
              <h2 className="text-base text-[#0B132B]">Invoice Register</h2>
            </div>
            {data.invoices.length === 0 ? (
              <p className="py-6 text-xs text-[#465066]">No invoices recorded yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-[#0B132B]/10 text-xs">
                {data.invoices.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between py-3.5">
                    <div>
                      <span className="font-mono text-[#FF7A00]">{inv.invoice_number}</span>
                      <p className="text-[#465066]">
                        Net £{Number(inv.net_gbp).toFixed(2)} + VAT £{Number(inv.vat_gbp).toFixed(2)} ·
                        Due {inv.due_date}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-[#0B132B]">
                        £{Number(inv.gross_gbp).toLocaleString('en-GB')}
                      </p>
                      <p className="text-[#465066]">{inv.payment_status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'APPROVALS' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
            <ShieldCheck className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-base text-[#0B132B]">Commercial Approval Authority Ledger</h2>
          </div>
          {data.approvalLogs.length === 0 ? (
            <p className="py-6 text-xs text-[#465066]">No commercial approvals recorded yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#0B132B]/10 text-xs">
              {data.approvalLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between py-3">
                  <div>
                    <span className="font-mono text-[#FF7A00]">{log.entity_type}</span> ·{' '}
                    <strong>{log.decision}</strong> by {log.approved_by_name}
                    <p className="text-[#465066]">Authority: {log.authority_used}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[#0B132B]">£{Number(log.amount_gbp).toLocaleString('en-GB')}</p>
                    <p className="font-mono text-[11px] text-[#8B96A7]">
                      {String(log.created_at).slice(0, 16)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
