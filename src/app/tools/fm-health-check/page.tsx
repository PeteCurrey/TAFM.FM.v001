'use client';

import React, { useState } from 'react';
import { ToolShell } from '@/components/tools/ToolShell';
import { ToolDeliveryBar } from '@/components/tools/ToolDeliveryBar';

const AREAS = [
  { id: 'docs', label: 'Statutory Certificates & Logbooks', detail: 'EICR, Gas Safe, FRA, ACOP L8 archived centrally' },
  { id: 'ppm', label: 'SFG20 Planned Maintenance Coverage', detail: '52-week schedule built from physical asset survey' },
  { id: 'reactive', label: 'Reactive Triage & Priority SLAs', detail: 'Clear escalation route and out-of-hours cover' },
  { id: 'register', label: 'Barcoded Asset Register', detail: 'Make, model, serial, and condition tracked in CAFM' },
  { id: 'vetting', label: 'Contractor Pre-Qualification', detail: 'SSIP / SafeContractor, CHAS, Gas Safe, NICEIC verified' },
  { id: 'energy', label: 'HVAC & BMS Energy Optimisation', detail: 'TM44 compliance and seasonal set-point checks' },
  { id: 'handover', label: 'Mobilisation & Exit Readiness', detail: 'Complete audit trail ready for landlord or insurer review' },
];

export default function FmHealthCheckPage() {
  const [scores, setScores] = useState<Record<string, number>>({
    docs: 3,
    ppm: 3,
    reactive: 4,
    register: 2,
    vetting: 4,
    energy: 2,
    handover: 3,
  });

  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  const maxTotal = AREAS.length * 5;
  const pct = Math.round((total / maxTotal) * 100);
  const statusLabel = pct >= 75 ? 'Strong Governance' : pct >= 50 ? 'Moderate Gaps' : 'High Risk';

  const weakAreas = AREAS.filter((a) => (scores[a.id] ?? 3) <= 2);

  const pdfPayload = {
    toolTitle: 'FM Building Health Check Diagnostic',
    summaryMetrics: [
      { label: 'Health Score', value: `${pct}%` },
      { label: 'Status', value: statusLabel },
      { label: 'Priority Actions', value: `${weakAreas.length} areas` },
    ],
    sections: [
      {
        heading: '7-Area Diagnostic Scores (1 = Critical Gap, 5 = Audit Ready)',
        rows: AREAS.map((a) => `${a.label}: ${scores[a.id]}/5 — ${a.detail}`),
      },
      {
        heading: 'Recommended TAFM Actions',
        rows:
          weakAreas.length > 0
            ? weakAreas.map((w) => `Prioritise ${w.label}: ${w.detail}`)
            : ['Maintain ongoing SFG20 audit cadence inside TAFM CAFM.'],
      },
    ],
  };

  return (
    <ToolShell
      kicker="Estate Diagnostic"
      title="FM Building Health Check"
      description="Score your current facilities management operation across 7 core governance areas to identify documentation gaps and operational risk."
    >
      <div className="space-y-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {AREAS.map((area) => {
              const val = scores[area.id] ?? 3;
              return (
                <div
                  key={area.id}
                  className="rounded-[4px] border border-white/10 bg-[#1C2541] p-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base text-white">{area.label}</h2>
                      <p className="mt-1 text-xs text-[#8B96A7]">{area.detail}</p>
                    </div>
                    <span className="tabular-nums text-lg text-[#FF7A00]">{val} / 5</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={val}
                    aria-label={area.label}
                    onChange={(e) =>
                      setScores((prev) => ({ ...prev, [area.id]: Number(e.target.value) }))
                    }
                    className="mt-3 w-full accent-[#FF7A00]"
                  />
                </div>
              );
            })}
          </div>

          <div className="rounded-[4px] border border-white/10 bg-[#1C2541] p-7 lg:col-span-4">
            <p className="type-kicker text-[#8B96A7]">Diagnostic Result</p>
            <p className="tabular-nums mt-3 text-5xl font-extralight text-[#FF7A00]">{pct}%</p>
            <p className="mt-2 text-lg text-white">{statusLabel}</p>
            <p className="mt-4 text-xs leading-relaxed text-[#CBD2DE]">
              Scores of 2 or below indicate areas where missing records or reactive-only processes
              expose the estate to compliance or downtime risk.
            </p>
          </div>
        </div>

        <ToolDeliveryBar payload={pdfPayload} />
      </div>
    </ToolShell>
  );
}
