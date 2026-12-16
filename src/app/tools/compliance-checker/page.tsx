'use client';

import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { ToolDeliveryBar } from '@/components/tools/ToolDeliveryBar';
import { STATUTORY_REGIMES } from '@/lib/tools/tafm-taxonomies';

export default function ComplianceCheckerPage() {
  const [siteName, setSiteName] = useState('Commercial Estate');
  const [confirmedIds, setConfirmedIds] = useState<string[]>(['fra', 'eicr', 'em-lighting']);

  const toggle = (id: string) => {
    setConfirmedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const scorePct = Math.round((confirmedIds.length / STATUTORY_REGIMES.length) * 100);
  const missing = STATUTORY_REGIMES.filter((r) => !confirmedIds.includes(r.id));

  const pdfPayload = {
    toolTitle: 'UK Statutory Compliance Screening Report',
    siteName,
    summaryMetrics: [
      { label: 'Readiness Score', value: `${scorePct}%` },
      { label: 'Confirmed Regimes', value: `${confirmedIds.length} / ${STATUTORY_REGIMES.length}` },
      { label: 'Unconfirmed Gaps', value: `${missing.length}` },
    ],
    sections: [
      {
        heading: 'Unconfirmed Statutory Duties Requiring Review',
        rows:
          missing.length > 0
            ? missing.map((m) => `${m.name} (${m.interval}) — ${m.legislation}`)
            : ['All 10 statutory regimes confirmed on file.'],
      },
      {
        heading: 'Confirmed Regimes on File',
        rows: STATUTORY_REGIMES.filter((r) => confirmedIds.includes(r.id)).map(
          (r) => `${r.name} — ${r.interval}`
        ),
      },
    ],
  };

  return (
    <ToolShell
      kicker="Statutory Screening"
      title="FM Compliance Checker"
      description="Screen your commercial estate across 10 UK statutory compliance regimes and export a branded TAFM gap analysis."
    >
      <div className="space-y-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-[4px] border border-white/10 bg-[#1C2541] p-5">
              <label htmlFor="comp-site" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
                Site / Portfolio Name
              </label>
              <input
                id="comp-site"
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="mt-2 w-full rounded-[2px] border border-white/20 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {STATUTORY_REGIMES.map((reg) => {
                const checked = confirmedIds.includes(reg.id);
                return (
                  <label
                    key={reg.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-[4px] border p-4 transition-colors ${
                      checked
                        ? 'border-[#FF7A00] bg-[#1C2541]'
                        : 'border-white/10 bg-[#070D1F] hover:border-white/25'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(reg.id)}
                      className="mt-1 h-4 w-4 accent-[#FF7A00]"
                    />
                    <div>
                      <p className="text-sm text-white">{reg.name}</p>
                      <p className="mt-1 text-xs text-[#FF7A00]">{reg.interval}</p>
                      <p className="mt-1 text-xs text-[#8B96A7]">{reg.legislation}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-7 lg:col-span-4">
            <div>
              <ShieldCheck className="h-7 w-7 text-[#FF7A00]" />
              <p className="type-kicker mt-4 text-[#8B96A7]">Estate Compliance Score</p>
              <p className="tabular-nums mt-2 text-5xl font-extralight text-white">{scorePct}%</p>
              <p className="mt-3 text-sm text-[#CBD2DE]">
                {confirmedIds.length} of {STATUTORY_REGIMES.length} statutory regimes confirmed on file.
              </p>

              {missing.length > 0 && (
                <div className="mt-6 space-y-2 border-t border-white/10 pt-5">
                  <p className="type-kicker text-[#FF7A00]">Priority Gaps</p>
                  {missing.slice(0, 5).map((m) => (
                    <p key={m.id} className="flex items-start gap-2 text-xs text-[#CBD2DE]">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF7A00]" />
                      <span>{m.name}</span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <ToolDeliveryBar payload={pdfPayload} />
      </div>
    </ToolShell>
  );
}
