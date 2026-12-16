'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Minus, Plus, ShieldAlert } from 'lucide-react';
import { ScrollBatchScope, SelfDrawingRule } from '@/components/motion/RevealPrimitives';
import type { SectorRichProfile } from '@/data/tafm-sector-profiles';

const DELIVERY_PHASES = [
  { num: '01', title: 'Asset Survey', desc: 'On-site barcode tagging and condition audit.' },
  { num: '02', title: 'Scope & SLAs', desc: 'SFG20 schedule matched to site operating hours.' },
  { num: '03', title: 'Mobilisation', desc: 'CAFM onboarding and smooth TUPE/contractor handover.' },
  { num: '04', title: 'Live Delivery', desc: 'Scheduled PPM plus priority-banded reactive cover.' },
  { num: '05', title: 'Governance', desc: 'Monthly compliance reporting and lifecycle planning.' },
];

export function SectorDetailSections({
  sectorTitle,
  profile,
}: {
  sectorTitle: string;
  profile: SectorRichProfile;
}) {
  const [activeTab, setActiveTab] = useState(profile.systemGroups[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const activeGroup =
    profile.systemGroups.find((g) => g.id === activeTab) ?? profile.systemGroups[0];

  return (
    <>
      {/* 1. Interactive Estate Disciplines & Systems Navigator */}
      <section className="bg-[#0B132B] py-20 text-[#F4F5F7] sm:py-24">
        <ScrollBatchScope className="tafm-container">
          <div data-reveal className="max-w-2xl">
            <div className="flex items-center gap-3">
              <SelfDrawingRule accent className="max-w-8" />
              <p className="type-kicker text-[#8B96A7]">Estate Disciplines &amp; Scopes</p>
            </div>
            <h2 className="type-h2 mt-4 text-white">
              Building systems managed for {sectorTitle}
            </h2>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {profile.systemGroups.map((g) => {
              const active = g.id === activeGroup.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveTab(g.id)}
                  className={`touch-target rounded-[2px] border px-4 py-2.5 text-sm transition-colors ${
                    active
                      ? 'border-[#FF7A00] bg-[#FF7A00] text-[#0B132B]'
                      : 'border-white/15 bg-[#1C2541] text-[#CBD2DE] hover:border-white/35'
                  }`}
                >
                  {g.title}
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-[4px] border border-white/10 bg-[#1C2541] p-7">
            <h3 className="type-h3 text-white">{activeGroup.title}</h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-3">
              {activeGroup.items.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-[2px] border border-white/10 bg-[#0B132B] p-4 text-sm text-[#CBD2DE]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollBatchScope>
      </section>

      {/* 2. Operational Risk & Mitigation Casebook */}
      <section className="border-y border-[#0B132B]/12 bg-white py-20 text-[#0B132B] sm:py-24">
        <ScrollBatchScope className="tafm-container">
          <div data-reveal className="max-w-2xl">
            <p className="type-kicker text-[#FF7A00]">Operational Risk &amp; Mitigation</p>
            <h2 className="type-h2 mt-3 text-[#0B132B]">
              Preventing critical estate disruption
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {profile.risks.map((r) => (
              <div
                key={r.risk}
                data-reveal
                className="tafm-card-hover flex flex-col justify-between rounded-[4px] border border-[#0B132B]/12 bg-[#F5F4F0] p-7"
              >
                <div>
                  <ShieldAlert className="h-5 w-5 text-[#FF7A00]" />
                  <h3 className="mt-4 text-lg text-[#0B132B]">{r.risk}</h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#465066]">
                    <span className="text-[#0B132B]">Impact:</span> {r.impact}
                  </p>
                </div>
                <p className="mt-5 border-t border-[#0B132B]/10 pt-4 text-xs leading-relaxed text-[#0B132B]">
                  <span className="text-[#FF7A00]">TAFM Mitigation:</span> {r.mitigation}
                </p>
              </div>
            ))}
          </div>
        </ScrollBatchScope>
      </section>

      {/* 3. 5-Phase Delivery Methodology */}
      <section className="bg-[#070D1F] py-20 text-[#F4F5F7] sm:py-24">
        <ScrollBatchScope className="tafm-container">
          <div data-reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="type-kicker text-[#8B96A7]">Delivery Methodology</p>
              <h2 className="type-h2 mt-3 text-white">How TAFM mobilises your estate</h2>
            </div>
            <Link href="/approach" className="tafm-text-link text-sm text-[#CBD2DE]">
              Full TAFM approach
              <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DELIVERY_PHASES.map((p) => (
              <div
                key={p.num}
                data-reveal
                className="tafm-card-hover rounded-[4px] border border-white/10 bg-[#1C2541] p-6"
              >
                <span className="tabular-nums text-xl font-extralight text-[#FF7A00]">{p.num}</span>
                <h3 className="mt-3 text-base text-white">{p.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">{p.desc}</p>
              </div>
            ))}
          </div>
        </ScrollBatchScope>
      </section>

      {/* 4. Sector FAQs */}
      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container max-w-4xl">
          <p className="type-kicker text-[#FF7A00]">Sector FAQs</p>
          <h2 className="type-h2 mt-3 text-[#0B132B]">Frequently Asked Questions</h2>

          <div className="mt-8 divide-y divide-[#0B132B]/12 border-y border-[#0B132B]/12">
            {profile.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="group touch-target flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="text-base text-[#0B132B] transition-colors group-hover:text-[#FF7A00] sm:text-lg">
                      {faq.question}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#0B132B]/15 bg-white">
                      {isOpen ? (
                        <Minus className="h-4 w-4 text-[#FF7A00]" />
                      ) : (
                        <Plus className="h-4 w-4 text-[#FF7A00]" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-[#465066]">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
