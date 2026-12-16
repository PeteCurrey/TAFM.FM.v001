'use client';

import React, { useEffect, useState } from 'react';
import { ToolShell } from '@/components/tools/ToolShell';
import { ToolDeliveryBar } from '@/components/tools/ToolDeliveryBar';

export default function FmRoiCalculatorPage() {
  const [sites, setSites] = useState(4);
  const [annualReactive, setAnnualReactive] = useState(48000);
  const [emergencySharePct, setEmergencySharePct] = useState(45);
  const [aiContext, setAiContext] = useState('');

  useEffect(() => {
    fetch('/api/tools/market-context?tool=roi')
      .then((r) => r.json())
      .then((d) => {
        if (d.content) setAiContext(d.content);
      })
      .catch(() => {});
  }, []);

  const emergencyPremiumSpend = Math.round(annualReactive * (emergencySharePct / 100));
  const perSiteReactive = Math.round(annualReactive / Math.max(1, sites));
  const threeYearReactiveExposure = annualReactive * 3;

  const pdfPayload = {
    toolTitle: 'FM Reactive vs Planned TCO Appraisal',
    siteName: `${sites} Commercial Site(s)`,
    summaryMetrics: [
      { label: 'Annual Reactive Spend', value: `£${annualReactive.toLocaleString()}` },
      { label: 'Out-of-Hours Exposure', value: `£${emergencyPremiumSpend.toLocaleString()}` },
      { label: '3-Year Reactive Total', value: `£${threeYearReactiveExposure.toLocaleString()}` },
    ],
    sections: [
      {
        heading: 'Current Estate Expenditure Profile',
        rows: [
          `Sites in Portfolio: ${sites}`,
          `Average Reactive Spend per Site: £${perSiteReactive.toLocaleString()} / year`,
          `Out-of-Hours / Emergency Callout Share: ${emergencySharePct}% (£${emergencyPremiumSpend.toLocaleString()} / year)`,
        ],
      },
      {
        heading: 'TAFM Operational Commentary',
        rows: [
          aiContext || 'Structured SFG20 planned maintenance reduces emergency breakdown frequency and extends plant life.',
        ],
      },
    ],
  };

  return (
    <ToolShell
      kicker="Total Cost of Ownership"
      title="FM ROI / TCO Calculator"
      description="Quantify your portfolio's reactive emergency exposure and model the operational shift to structured SFG20 planned maintenance."
    >
      <div className="space-y-8">
        <div className="grid gap-6 rounded-[4px] border border-white/10 bg-[#1C2541] p-6 sm:p-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <label htmlFor="roi-sites" className="flex justify-between text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
                <span>Number of Sites</span>
                <span className="tabular-nums text-[#FF7A00]">{sites} sites</span>
              </label>
              <input
                id="roi-sites"
                type="range"
                min={1}
                max={40}
                value={sites}
                onChange={(e) => setSites(Number(e.target.value))}
                className="mt-3 w-full accent-[#FF7A00]"
              />
            </div>

            <div>
              <label htmlFor="roi-spend" className="flex justify-between text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
                <span>Annual Reactive Callout Spend (£)</span>
                <span className="tabular-nums text-[#FF7A00]">£{annualReactive.toLocaleString()}</span>
              </label>
              <input
                id="roi-spend"
                type="range"
                min={5000}
                max={300000}
                step={5000}
                value={annualReactive}
                onChange={(e) => setAnnualReactive(Number(e.target.value))}
                className="mt-3 w-full accent-[#FF7A00]"
              />
            </div>

            <div>
              <label htmlFor="roi-emerg" className="flex justify-between text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
                <span>Out-of-Hours / Emergency Share (%)</span>
                <span className="tabular-nums text-[#FF7A00]">{emergencySharePct}%</span>
              </label>
              <input
                id="roi-emerg"
                type="range"
                min={10}
                max={80}
                step={5}
                value={emergencySharePct}
                onChange={(e) => setEmergencySharePct(Number(e.target.value))}
                className="mt-3 w-full accent-[#FF7A00]"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#0B132B] p-6 lg:col-span-5">
            <div className="space-y-4">
              <div>
                <p className="type-kicker text-[#8B96A7]">Per-Site Reactive Exposure</p>
                <p className="tabular-nums mt-1 text-3xl font-extralight text-[#FF7A00]">
                  £{perSiteReactive.toLocaleString()} / yr
                </p>
              </div>
              <div>
                <p className="type-kicker text-[#8B96A7]">3-Year Unplanned Spend</p>
                <p className="tabular-nums mt-1 text-2xl font-extralight text-white">
                  £{threeYearReactiveExposure.toLocaleString()}
                </p>
              </div>
              {aiContext && (
                <p className="border-t border-white/10 pt-4 text-xs leading-relaxed text-[#CBD2DE]">
                  {aiContext}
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
