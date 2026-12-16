'use client';

import React, { useEffect, useState } from 'react';
import { ToolShell } from '@/components/tools/ToolShell';
import { ToolDeliveryBar } from '@/components/tools/ToolDeliveryBar';

const SECTOR_RATES: Record<string, { label: string; low: number; high: number }> = {
  office: { label: 'Commercial Offices', low: 1.4, high: 2.3 },
  logistics: { label: 'Logistics & Warehousing', low: 0.75, high: 1.35 },
  industrial: { label: 'Industrial & Manufacturing', low: 1.65, high: 2.8 },
  retail: { label: 'Retail & Shopping Centres', low: 1.3, high: 2.1 },
  healthcare: { label: 'Healthcare & Clinical', low: 2.4, high: 3.9 },
};

export default function PpmEstimatorPage() {
  const [sector, setSector] = useState('office');
  const [sqFt, setSqFt] = useState(25000);
  const [scope, setScope] = useState<'hard' | 'total'>('hard');
  const [aiNote, setAiNote] = useState('');

  useEffect(() => {
    fetch('/api/tools/market-context?tool=ppm')
      .then((r) => r.json())
      .then((d) => {
        if (d.content) setAiNote(d.content);
      })
      .catch(() => {});
  }, []);

  const rate = SECTOR_RATES[sector] ?? SECTOR_RATES.office;
  const multiplier = scope === 'total' ? 1.55 : 1;
  const lowBudget = Math.round(sqFt * rate.low * multiplier);
  const highBudget = Math.round(sqFt * rate.high * multiplier);

  const pdfPayload = {
    toolTitle: 'Indicative PPM Budget Estimate',
    siteName: `${rate.label} — ${sqFt.toLocaleString()} sq ft`,
    summaryMetrics: [
      { label: 'Annual Range (Low)', value: `£${lowBudget.toLocaleString()}` },
      { label: 'Annual Range (High)', value: `£${highBudget.toLocaleString()}` },
      { label: 'Scope Model', value: scope === 'total' ? 'Total FM (Hard + Soft)' : 'Hard FM & Statutory' },
    ],
    sections: [
      {
        heading: 'Planning Parameters',
        rows: [
          `Building Sector: ${rate.label}`,
          `Gross Internal Area: ${sqFt.toLocaleString()} sq ft`,
          `Contract Scope: ${scope === 'total' ? 'Integrated Hard & Soft FM' : 'Hard FM (M&E, HVAC, Statutory)'}`,
        ],
      },
      {
        heading: 'Operational Context',
        rows: [
          aiNote || 'Indicative ranges require validation through an on-site TAFM physical asset condition survey.',
        ],
      },
    ],
  };

  return (
    <ToolShell
      kicker="Budget Modelling"
      title="PPM Cost Estimator"
      description="Model indicative annual Planned Preventative Maintenance budget ranges by floor area, building sector complexity, and contract scope."
    >
      <div className="space-y-8">
        <div className="grid gap-6 rounded-[4px] border border-white/10 bg-[#1C2541] p-6 sm:p-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <label htmlFor="est-sector" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
                Building Sector
              </label>
              <select
                id="est-sector"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="mt-2 w-full rounded-[2px] border border-white/20 bg-[#0B132B] px-3.5 py-3 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
              >
                {Object.entries(SECTOR_RATES).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="est-sqft" className="flex justify-between text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
                <span>Gross Internal Area (sq ft)</span>
                <span className="tabular-nums text-[#FF7A00]">{sqFt.toLocaleString()} sq ft</span>
              </label>
              <input
                id="est-sqft"
                type="range"
                min={2500}
                max={250000}
                step={2500}
                value={sqFt}
                onChange={(e) => setSqFt(Number(e.target.value))}
                className="mt-3 w-full accent-[#FF7A00]"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setScope('hard')}
                className={`rounded-[2px] border px-4 py-2.5 text-sm ${
                  scope === 'hard'
                    ? 'border-[#FF7A00] bg-[#FF7A00] text-[#0B132B]'
                    : 'border-white/20 bg-[#0B132B] text-[#CBD2DE]'
                }`}
              >
                Hard FM &amp; Statutory
              </button>
              <button
                type="button"
                onClick={() => setScope('total')}
                className={`rounded-[2px] border px-4 py-2.5 text-sm ${
                  scope === 'total'
                    ? 'border-[#FF7A00] bg-[#FF7A00] text-[#0B132B]'
                    : 'border-white/20 bg-[#0B132B] text-[#CBD2DE]'
                }`}
              >
                Total Integrated FM
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#0B132B] p-6 lg:col-span-5">
            <div>
              <p className="type-kicker text-[#8B96A7]">Indicative Annual Range</p>
              <p className="tabular-nums mt-3 text-3xl font-extralight text-[#FF7A00] sm:text-4xl">
                £{lowBudget.toLocaleString()} – £{highBudget.toLocaleString()}
              </p>
              <p className="mt-2 text-xs text-[#8B96A7]">per annum (ex. VAT, indicative)</p>
              {aiNote && (
                <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#CBD2DE]">
                  {aiNote}
                </p>
              )}
            </div>
          </div>
        </div>

        <ToolDeliveryBar payload={pdfPayload} />
      </div>
    </ToolShell>
  );
}
