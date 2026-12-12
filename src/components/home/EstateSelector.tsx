'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ESTATE_PROFILES } from '@/data/tafm-data';
import { ScrollBatchScope } from '@/components/motion/RevealPrimitives';
import { gsap, useGSAP } from '@/lib/gsap';

export function EstateSelector() {
  const [selectedId, setSelectedId] = useState(ESTATE_PROFILES[0].id);
  const panelRef = useRef<HTMLDivElement>(null);
  const current =
    ESTATE_PROFILES.find((e) => e.id === selectedId) ?? ESTATE_PROFILES[0];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!panelRef.current) return;
        gsap.fromTo(
          panelRef.current,
          { y: 12, opacity: 0.35 },
          { y: 0, opacity: 1, duration: 0.45, ease: 'expo.out', clearProps: 'transform,opacity' }
        );
      });
    },
    { dependencies: [selectedId], scope: panelRef }
  );

  return (
    <section className="bg-[#0B132B] py-20 text-[#F4F5F7] sm:py-28">
      <ScrollBatchScope className="tafm-container">
        <div data-reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
              <p className="type-kicker text-[#8B96A7]">Tailored Delivery</p>
            </div>
            <h2 className="type-h2 mt-4 text-[#F4F5F7]">
              How the estate shapes the maintenance plan
            </h2>
          </div>
          <p className="max-w-[44ch] text-sm leading-relaxed text-[#CBD2DE]">
            Select an estate type to inspect how TAFM aligns statutory testing, access windows, and
            engineering priorities to real operating conditions.
          </p>
        </div>

        {/* Selector Tabs */}
        <div
          role="tablist"
          aria-label="Estate profiles"
          className="mt-10 flex flex-wrap gap-2 border-b border-white/10 pb-6"
        >
          {ESTATE_PROFILES.map((profile) => {
            const active = profile.id === current.id;
            return (
              <button
                key={profile.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedId(profile.id)}
                className={`touch-target rounded-[2px] border px-4 py-2.5 text-sm transition-all duration-200 ${
                  active
                    ? 'border-[#FF7A00] bg-[#FF7A00] text-[#0B132B]'
                    : 'border-white/15 bg-[#1C2541]/60 text-[#CBD2DE] hover:border-white/30 hover:text-white'
                }`}
              >
                {profile.name}
              </button>
            );
          })}
        </div>

        {/* Active Estate Panel */}
        <div
          ref={panelRef}
          role="tabpanel"
          className="mt-8 grid gap-8 rounded-[4px] border border-white/10 bg-[#1C2541] p-6 sm:p-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <span className="inline-block rounded-[2px] border border-[#FF7A00]/40 bg-[#FF7A00]/10 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-[#FF7A00]">
              {current.badge}
            </span>
            <h3 className="type-h3 mt-4 text-white">{current.name}</h3>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div className="border-l border-white/15 pl-4">
                <p className="type-kicker text-[#8B96A7]">Operational Reality</p>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD2DE]">
                  {current.operationalReality}
                </p>
              </div>
              <div className="border-l border-[#FF7A00]/60 pl-4">
                <p className="type-kicker text-[#8B96A7]">Maintenance Window</p>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD2DE]">
                  {current.maintenanceReality}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#0B132B]/70 p-6 lg:col-span-5">
            <div>
              <p className="type-kicker text-[#8B96A7]">Priority Engineering Scopes</p>
              <ul className="mt-4 space-y-3">
                {current.priorities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#F4F5F7]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 border-t border-white/10 pt-5">
              <Link href="/contact" className="tafm-text-link text-sm text-white">
                Request an asset survey for this estate
                <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
              </Link>
            </div>
          </div>
        </div>
      </ScrollBatchScope>
    </section>
  );
}
