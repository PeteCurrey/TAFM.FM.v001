'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';

const ASSET_SYSTEMS = [
  { id: 'hvac', label: 'HVAC / Chillers / AHUs', tasks: ['Filter & coil clean (Quarterly)', 'F-Gas leak check (Annual)', 'TM44 inspection (5-Yearly)'] },
  { id: 'electrical', label: 'HV/LV Switchgear & Distribution', tasks: ['Thermal imaging survey (Annual)', 'Fixed-wire EICR (5-Yearly / 3-Yearly)', 'Emergency lighting 3hr test (Annual)'] },
  { id: 'gas', label: 'Commercial Boilers & Gas', tasks: ['Gas safety & combustion check (Annual)', 'Pressurisation & expansion check (Semi-Annual)'] },
  { id: 'water', label: 'Hot & Cold Water Systems', tasks: ['Sentinel tap temperature log (Monthly)', 'Tank & calorifier inspection (Annual)', 'ACOP L8 risk assessment (2-Yearly)'] },
  { id: 'fire', label: 'Fire Detection & Life Safety', tasks: ['BS 5839 fire alarm service (Semi-Annual)', 'Fire damper drop test (Annual)', 'Fire Risk Assessment review (Annual)'] },
];

const COMPLIANCE_ITEMS = [
  { id: 'fra', label: 'Current Fire Risk Assessment (within 12 months)' },
  { id: 'eicr', label: 'Satisfactory Fixed Wire EICR certificate on file' },
  { id: 'emlight', label: 'Monthly & annual BS 5266 Emergency Lighting logs' },
  { id: 'legionella', label: 'ACOP L8 Legionella Risk Assessment & monthly temp logs' },
  { id: 'gas', label: 'Annual Gas Safe CP42 / CP15 commercial certificate' },
  { id: 'fgas', label: 'F-Gas register & leak inspection records for AC plant' },
];

export function FmToolsSuite() {
  const [selectedSystems, setSelectedSystems] = useState<string[]>(['hvac', 'electrical', 'fire']);
  const [checkedCompliance, setCheckedCompliance] = useState<string[]>(['fra', 'eicr']);
  const [sites, setSites] = useState<number>(3);
  const [annualReactive, setAnnualReactive] = useState<number>(24000);

  const toggleSystem = (id: string) => {
    setSelectedSystems((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleCompliance = (id: string) => {
    setCheckedCompliance((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const activeAssets = ASSET_SYSTEMS.filter((s) => selectedSystems.includes(s.id));
  const complianceCount = checkedCompliance.length;
  const totalCompliance = COMPLIANCE_ITEMS.length;
  const perSiteReactive = Math.round(annualReactive / Math.max(1, sites));

  return (
    <div className="space-y-16">
      {/* Tool 1: PPM Schedule Builder */}
      <section
        id="ppm-builder"
        className="scroll-mt-28 rounded-[4px] border border-white/10 bg-[#1C2541] p-6 sm:p-10"
      >
        <p className="type-kicker text-[#FF7A00]">Tool 01</p>
        <h2 className="type-h2 mt-2 text-white">SFG20 PPM Schedule Builder</h2>
        <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-[#CBD2DE]">
          Select the building systems installed at your site to preview the core planned
          preventative maintenance tasks TAFM maps into a 52-week calendar.
        </p>

        <div className="mt-6 flex flex-wrap gap-2.5">
          {ASSET_SYSTEMS.map((sys) => {
            const active = selectedSystems.includes(sys.id);
            return (
              <button
                key={sys.id}
                type="button"
                onClick={() => toggleSystem(sys.id)}
                className={`touch-target rounded-[2px] border px-4 py-2 text-xs sm:text-sm transition-colors ${
                  active
                    ? 'border-[#FF7A00] bg-[#FF7A00] text-[#0B132B]'
                    : 'border-white/15 bg-[#0B132B] text-[#CBD2DE] hover:border-white/35'
                }`}
              >
                {sys.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeAssets.map((sys) => (
            <div key={sys.id} className="rounded-[4px] border border-white/10 bg-[#0B132B] p-5">
              <h3 className="text-base text-white">{sys.label}</h3>
              <ul className="mt-3 space-y-2">
                {sys.tasks.map((t) => (
                  <li key={t} className="flex items-start gap-2 text-xs text-[#CBD2DE]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF7A00]" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Tool 2: FM Compliance Checker */}
      <section
        id="compliance-checker"
        className="scroll-mt-28 rounded-[4px] border border-[#0B132B]/12 bg-[#F5F4F0] p-6 text-[#0B132B] sm:p-10"
      >
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="type-kicker text-[#FF7A00]">Tool 02</p>
            <h2 className="type-h2 mt-2 text-[#0B132B]">Statutory Compliance Screening</h2>
            <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-[#465066]">
              Tick the current statutory certificates you hold on file for your estate.
            </p>

            <div className="mt-6 space-y-3">
              {COMPLIANCE_ITEMS.map((item) => {
                const checked = checkedCompliance.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center gap-3 rounded-[4px] border border-[#0B132B]/12 bg-white p-4 text-sm text-[#0B132B]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCompliance(item.id)}
                      className="h-4 w-4 accent-[#FF7A00]"
                    />
                    <span>{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[4px] bg-[#0B132B] p-8 text-white lg:col-span-5">
            <div>
              <p className="type-kicker text-[#8B96A7]">Readiness Summary</p>
              <p className="tabular-nums mt-4 text-5xl font-extralight text-[#FF7A00]">
                {complianceCount} / {totalCompliance}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">
                {complianceCount === totalCompliance
                  ? 'All six core UK statutory regimes are accounted for. TAFM can consolidate these into one CAFM calendar.'
                  : `${totalCompliance - complianceCount} statutory regime(s) unconfirmed. Missing records are the first item TAFM resolves during an asset survey.`}
              </p>
            </div>
            <div className="mt-8">
              <Link href="/contact" className="btn-tafm-primary w-full">
                Book a Compliance Audit
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Tool 3: Portfolio Reactive Spend Planner */}
      <section
        id="roi-calculator"
        className="scroll-mt-28 rounded-[4px] border border-white/10 bg-[#1C2541] p-6 sm:p-10"
      >
        <p className="type-kicker text-[#FF7A00]">Tool 03</p>
        <h2 className="type-h2 mt-2 text-white">Portfolio Reactive Spend Breakdown</h2>
        <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-[#CBD2DE]">
          Enter your site count and approximate annual reactive callout spend to benchmark per-site
          emergency exposure before a physical asset survey.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <div>
              <label htmlFor="sites-range" className="flex justify-between text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
                <span>Number of Commercial Sites</span>
                <span className="tabular-nums text-[#FF7A00]">{sites} sites</span>
              </label>
              <input
                id="sites-range"
                type="range"
                min={1}
                max={50}
                value={sites}
                onChange={(e) => setSites(Number(e.target.value))}
                className="mt-3 w-full accent-[#FF7A00]"
              />
            </div>

            <div>
              <label htmlFor="reactive-range" className="flex justify-between text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
                <span>Annual Reactive Callout Spend (£)</span>
                <span className="tabular-nums text-[#FF7A00]">£{annualReactive.toLocaleString()}</span>
              </label>
              <input
                id="reactive-range"
                type="range"
                min={5000}
                max={250000}
                step={5000}
                value={annualReactive}
                onChange={(e) => setAnnualReactive(Number(e.target.value))}
                className="mt-3 w-full accent-[#FF7A00]"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#0B132B] p-6">
            <div>
              <p className="type-kicker text-[#8B96A7]">Current Reactive Exposure per Site</p>
              <p className="tabular-nums mt-3 text-4xl font-extralight text-white">
                £{perSiteReactive.toLocaleString()} <span className="text-sm text-[#8B96A7]">/ site / year</span>
              </p>
              <div className="mt-4 flex items-start gap-2.5 text-xs leading-relaxed text-[#CBD2DE]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                <span>
                  Reactive callouts carry premium out-of-hours rates and operational downtime. A
                  TAFM asset survey identifies which recurring faults can be prevented through
                  scheduled PPM.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
