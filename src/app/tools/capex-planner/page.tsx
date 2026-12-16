'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ToolShell } from '@/components/tools/ToolShell';
import { ToolDeliveryBar } from '@/components/tools/ToolDeliveryBar';
import { SFG20_ASSETS } from '@/lib/tools/tafm-taxonomies';

export default function CapexPlannerPage() {
  const [ages, setAges] = useState<Record<string, number>>({
    'hvac-vrf': 11,
    'hvac-ahu': 14,
    'gas-boiler': 12,
    'elec-lv-db': 18,
    'water-booster': 9,
  });
  const [commentary, setCommentary] = useState('');

  const items = useMemo(
    () =>
      SFG20_ASSETS.filter((a) => ages[a.id] !== undefined).map((a) => {
        const age = ages[a.id] ?? 10;
        const remaining = Math.max(0, a.typicalLifespanYears - age);
        const windowLabel =
          remaining <= 2
            ? 'Immediate (Years 1 to 2)'
            : remaining <= 5
            ? 'Near-Term (Years 3 to 5)'
            : 'Long-Term (Years 6 to 10)';
        return { ...a, age, remaining, windowLabel };
      }),
    [ages]
  );

  const immediateCount = items.filter((i) => i.remaining <= 2).length;
  const profile =
    immediateCount >= 2 ? 'high_risk' : immediateCount === 1 ? 'balanced_estate' : 'modern_estate';

  useEffect(() => {
    fetch(`/api/tools/market-context?tool=capex&profile=${profile}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.content) setCommentary(d.content);
      })
      .catch(() => {});
  }, [profile]);

  const totalLow = items.reduce((s, i) => s + i.replacementCostLow, 0);
  const totalHigh = items.reduce((s, i) => s + i.replacementCostHigh, 0);

  const pdfPayload = {
    toolTitle: '10-Year Asset Lifecycle & CAPEX Forecast',
    siteName: `Portfolio Profile: ${profile.replace('_', ' ')}`,
    summaryMetrics: [
      { label: 'CAPEX Range (Low)', value: `£${totalLow.toLocaleString()}` },
      { label: 'CAPEX Range (High)', value: `£${totalHigh.toLocaleString()}` },
      { label: 'Immediate Renewals', value: `${immediateCount} plant items` },
    ],
    sections: [
      {
        heading: 'Plant Replacement Horizon',
        rows: items.map(
          (i) =>
            `${i.name} (Age: ${i.age} yrs / Typical Life: ${i.typicalLifespanYears} yrs) -> ${i.windowLabel} | Est. £${i.replacementCostLow.toLocaleString()}–£${i.replacementCostHigh.toLocaleString()}`
        ),
      },
      {
        heading: 'Lifecycle Governance Commentary',
        rows: [commentary || 'Structured CAPEX forecasting avoids emergency procurement surcharges.'],
      },
    ],
  };

  return (
    <ToolShell
      kicker="10-Year Capital Forecast"
      title="Asset Lifecycle & CAPEX Planner"
      description="Adjust the current age of your primary building plant to forecast rolling 10-year replacement windows and capital budgets."
    >
      <div className="space-y-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-[4px] border border-white/10 bg-[#1C2541] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base text-white">{item.name}</h2>
                    <p className="text-xs text-[#8B96A7]">
                      Typical service life: {item.typicalLifespanYears} years · {item.windowLabel}
                    </p>
                  </div>
                  <span className="tabular-nums text-sm text-[#FF7A00]">
                    Age: {item.age} yrs
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={28}
                  value={item.age}
                  aria-label={`${item.name} age`}
                  onChange={(e) =>
                    setAges((prev) => ({ ...prev, [item.id]: Number(e.target.value) }))
                  }
                  className="mt-3 w-full accent-[#FF7A00]"
                />
              </div>
            ))}
          </div>

          <div className="rounded-[4px] border border-white/10 bg-[#1C2541] p-7 lg:col-span-5">
            <p className="type-kicker text-[#8B96A7]">10-Year Indicative CAPEX</p>
            <p className="tabular-nums mt-3 text-3xl font-extralight text-[#FF7A00]">
              £{totalLow.toLocaleString()} – £{totalHigh.toLocaleString()}
            </p>
            <p className="mt-2 text-xs text-[#8B96A7]">
              {immediateCount} plant item(s) within 2 years of typical replacement threshold.
            </p>
            {commentary && (
              <p className="mt-6 border-t border-white/10 pt-5 text-xs leading-relaxed text-[#CBD2DE]">
                {commentary}
              </p>
            )}
          </div>
        </div>

        <ToolDeliveryBar payload={pdfPayload} />
      </div>
    </ToolShell>
  );
}
