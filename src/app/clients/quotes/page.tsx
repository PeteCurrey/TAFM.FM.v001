'use client';

import React from 'react';
import { CheckCircle2, HelpCircle, FileCheck2 } from 'lucide-react';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';

export default function ClientQuotesPage() {
  const { quotes, updateQuoteStatus } = usePortalStore();

  return (
    <div className="space-y-6">
      <div className="border-b border-[#0B132B]/12 pb-5">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
          Commercial Governance
        </p>
        <h1 className="mt-1 text-2xl font-extralight text-[#0B132B] sm:text-3xl">
          Remedial Quotes &amp; Approvals
        </h1>
        <p className="mt-1 text-sm text-[#465066]">
          Review scoped remedial works, approve expenditure directly, or raise a commercial query.
        </p>
      </div>

      <div className="space-y-4">
        {quotes.map((q) => (
          <div
            key={q.id}
            className="flex flex-col justify-between gap-5 rounded-[4px] border border-[#0B132B]/12 bg-white p-6 lg:flex-row lg:items-center"
          >
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1 font-mono text-xs text-[#FF7A00]">
                  <FileCheck2 className="h-3.5 w-3.5" />
                  {q.quoteNumber}
                </span>
                <span
                  className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] ${
                    q.status === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : q.status === 'QUERIED'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-[#FF7A00]/15 text-[#B45309]'
                  }`}
                >
                  {q.status.replace('_', ' ')}
                </span>
                <span className="text-xs text-[#465066]">{q.siteName}</span>
                {q.linkedWorkOrder && (
                  <span className="font-mono text-[11px] text-[#465066]">
                    Linked: {q.linkedWorkOrder}
                  </span>
                )}
              </div>

              <h2 className="mt-2 text-lg text-[#0B132B]">{q.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#465066]">{q.scopeSummary}</p>
              <p className="mt-2 text-[11px] text-[#8B96A7]">
                Trade: {q.trade} · Issued {q.issuedAt} · Valid until {q.validUntil}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-3 border-t border-[#0B132B]/10 pt-4 lg:items-end lg:border-t-0 lg:pt-0">
              <div className="lg:text-right">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                  Fixed Price (ex VAT)
                </p>
                <p className="text-2xl text-[#0B132B]">
                  £{q.amountGbp.toLocaleString('en-GB')}
                </p>
              </div>

              {q.status === 'PENDING_APPROVAL' && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateQuoteStatus(q.id, 'APPROVED')}
                    className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#FF7A00] px-4 py-2 text-xs text-[#0B132B] hover:bg-[#ff8c1a]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Approve Works</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQuoteStatus(q.id, 'QUERIED')}
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#0B132B]/20 px-3.5 py-2 text-xs text-[#0B132B] hover:border-[#FF7A00]"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Query Scope</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
