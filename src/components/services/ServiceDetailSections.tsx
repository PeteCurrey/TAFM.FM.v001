'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileCheck2,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { ScrollBatchScope, SelfDrawingRule } from '@/components/motion/RevealPrimitives';
import type { ServiceAssetGroup, ServiceFaqItem } from '@/data/tafm-service-profiles';
import { SECTORS, TAFM_BRAND } from '@/data/tafm-data';

const SCOPE_PILLARS = [
  { label: 'Statutory Audit', sublabel: 'Evidenced Compliance', icon: ShieldCheck },
  { label: 'Planned PPM', sublabel: 'SFG20 Maintenance Regimes', icon: Wrench },
  { label: 'Reactive Desk', sublabel: 'Out-of-Hours Support', icon: Zap },
  { label: 'TAFM CAFM Portal', sublabel: 'Digital Audit Archive', icon: Database },
];

const DELIVERY_STEPS = [
  {
    number: '01',
    title: 'Site Survey & Asset Audit',
    description:
      'Physical review of all mechanical, electrical, or fabric assets, recording condition, serial numbers, and statutory status.',
    deliverable: 'Initial Asset Condition Register',
  },
  {
    number: '02',
    title: 'Scope & SLA Engineering',
    description:
      'Developing tailored SFG20 maintenance regimes, priority response bands, and contract milestones for your estate.',
    deliverable: 'Tailored Planned Maintenance Schedule',
  },
  {
    number: '03',
    title: 'Mobilisation & Tagging',
    description:
      'Digital QR tagging of all plant assets, TAFM CAFM onboarding, and structured handover with a named account manager.',
    deliverable: 'Live Digital Portal & Logbooks',
  },
  {
    number: '04',
    title: 'Proactive & Reactive Delivery',
    description:
      'Execution of scheduled PPM routines alongside centralised operations desk dispatch for urgent repairs and breakdowns.',
    deliverable: 'Real-Time Work Order Tracking',
  },
  {
    number: '05',
    title: 'Reporting & Governance',
    description:
      'Monthly statutory compliance certification, SLA adherence tracking, and forward capital replacement recommendations.',
    deliverable: 'Consolidated Executive Report',
  },
];

const PLANNED_ITEMS = [
  'SFG20-aligned maintenance tasks scheduled across all equipment',
  'Statutory inspection & certification (EICR, Gas Safety, TM44, Fire)',
  'Lubrication, filter changes, belt tensioning, and coil cleaning',
  'Asset degradation profiling and forward capital planning',
  'Compliance logbook archival in the TAFM CAFM Portal',
];

const REACTIVE_ITEMS = [
  'Central operations desk coordinating regional mobile engineers',
  'Prioritised response bands based on plant criticality and site safety',
  'Mobile diagnostic tooling and common van stock components',
  'Root-cause fault identification preventing repeat breakdowns',
  'Digital work order tracking and photographic completion proof',
];

const CAFM_FEATURES = [
  {
    icon: QrCode,
    title: 'Digital QR Asset Tagging',
    desc: 'Physical barcode and QR scanning at each plant asset verifies attendance and records precise visit timestamps.',
  },
  {
    icon: FileCheck2,
    title: 'Audit-Ready Certificates',
    desc: 'EICR reports, Gas Safety records, F-Gas logs, and emergency lighting certificates archived and searchable by site.',
  },
  {
    icon: ClipboardCheck,
    title: 'Live Work Order Triage',
    desc: 'Track reactive requests from initial helpdesk logging through mobile engineer dispatch to completion sign-off.',
  },
  {
    icon: Database,
    title: 'Estate Performance Reporting',
    desc: 'Monthly executive summaries detailing SLA adherence, statutory compliance status, and asset lifecycle condition.',
  },
];

interface ServiceDetailSectionsProps {
  serviceTitle: string;
  editorialHeading: string;
  editorialParagraphs: string[];
  assetGroups: ServiceAssetGroup[];
  faqs: ServiceFaqItem[];
}

export function ServiceDetailSections({
  serviceTitle,
  editorialHeading,
  editorialParagraphs,
  assetGroups,
  faqs,
}: ServiceDetailSectionsProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const featuredSectors = SECTORS.slice(0, 6);

  return (
    <>
      {/* 1. Scope Strip */}
      <section className="border-b border-white/10 bg-[#0B132B] py-6">
        <div className="tafm-container grid grid-cols-2 gap-4 lg:grid-cols-4">
          {SCOPE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-[2px] border border-white/10 bg-[#1C2541]/60 px-4 py-3"
              >
                <Icon className="h-5 w-5 shrink-0 text-[#FF7A00]" strokeWidth={1.5} />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#FF7A00]">
                    {item.label}
                  </p>
                  <p className="text-xs text-[#CBD2DE]">{item.sublabel}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Technical Excellence & Editorial Overview */}
      <section className="border-b border-[#0B132B]/12 bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <ScrollBatchScope className="tafm-container grid items-start gap-12 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-8">
            <div className="flex items-center gap-3">
              <SelfDrawingRule accent className="max-w-8" />
              <p className="type-kicker text-[#465066]">Technical Excellence</p>
            </div>
            <h2 className="type-h2 mt-4 text-[#0B132B]">{editorialHeading}</h2>
            <div className="mt-6 space-y-5 text-base leading-relaxed text-[#465066]">
              {editorialParagraphs.map((para, idx) => (
                <p key={idx} className="max-w-[64ch]">
                  {para}
                </p>
              ))}
            </div>
          </div>

          <aside
            data-reveal
            className="rounded-[4px] border border-[#0B132B]/12 bg-[#0B132B] p-8 text-[#F4F5F7] lg:col-span-4"
          >
            <p className="type-kicker text-[#FF7A00]">Technical Standards</p>
            <p className="mt-2 text-2xl font-extralight text-white">SFG20 Aligned</p>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">
              Every {serviceTitle} programme is structured around physical asset condition surveys,
              statutory testing intervals, and evidenced digital sign-off.
            </p>
            <div className="mt-6 border-t border-white/10 pt-5 text-xs text-[#8B96A7]">
              Direct operations desk: {TAFM_BRAND.phone.display}
            </div>
          </aside>
        </ScrollBatchScope>
      </section>

      {/* 3. Supported Assets Register */}
      <section className="border-b border-[#0B132B]/12 bg-white py-20 text-[#0B132B] sm:py-24">
        <ScrollBatchScope className="tafm-container">
          <div data-reveal className="max-w-2xl">
            <div className="flex items-center gap-3">
              <SelfDrawingRule accent className="max-w-8" />
              <p className="type-kicker text-[#465066]">Equipment &amp; Scope Register</p>
            </div>
            <h2 className="type-h2 mt-4 text-[#0B132B]">Plant, Systems &amp; Assets Covered</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#465066]">
              Structured maintenance regimes tailored to commercial building services and statutory
              obligations.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {assetGroups.map((cat) => (
              <div
                key={cat.title}
                data-reveal
                className="tafm-card-hover rounded-[4px] border border-[#0B132B]/12 bg-[#F5F4F0] p-7"
              >
                <p className="type-kicker text-[#FF7A00]">{cat.subtitle}</p>
                <h3 className="type-h3 mt-2 text-[#0B132B]">{cat.title}</h3>
                <ul className="mt-5 space-y-2.5 border-t border-[#0B132B]/10 pt-4">
                  {cat.assets.map((asset) => (
                    <li
                      key={asset}
                      className="flex items-start gap-2.5 text-sm text-[#0B132B]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                      <span>{asset}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </ScrollBatchScope>
      </section>

      {/* 4. 5-Stage Contract Delivery Process */}
      <section className="bg-[#0B132B] py-20 text-[#F4F5F7] sm:py-28">
        <ScrollBatchScope className="tafm-container">
          <div data-reveal className="max-w-2xl">
            <div className="flex items-center gap-3">
              <SelfDrawingRule accent className="max-w-8" />
              <p className="type-kicker text-[#8B96A7]">Operational Framework</p>
            </div>
            <h2 className="type-h2 mt-4 text-white">
              Our 5-Stage Contract Delivery Process
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">
              A transparent operational roadmap from initial physical asset survey to ongoing
              digital compliance governance.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {DELIVERY_STEPS.map((step) => (
              <div
                key={step.number}
                data-reveal
                className="tafm-card-hover flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-6"
              >
                <div>
                  <span className="tabular-nums text-2xl font-extralight text-[#FF7A00]">
                    {step.number}
                  </span>
                  <h3 className="mt-3 text-base text-white">{step.title}</h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#CBD2DE]">
                    {step.description}
                  </p>
                </div>
                <p className="mt-5 border-t border-white/10 pt-3 text-[11px] uppercase tracking-[0.12em] text-[#8B96A7]">
                  {step.deliverable}
                </p>
              </div>
            ))}
          </div>
        </ScrollBatchScope>
      </section>

      {/* 5. Planned vs Reactive Split */}
      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <ScrollBatchScope className="tafm-container">
          <div data-reveal className="max-w-2xl">
            <p className="type-kicker text-[#FF7A00]">Delivery Balance</p>
            <h2 className="type-h2 mt-3 text-[#0B132B]">
              Planned Preventative Care vs Reactive Response
            </h2>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <div
              data-reveal
              className="tafm-card-hover rounded-[4px] border border-[#0B132B]/12 bg-white p-8"
            >
              <div className="flex items-center gap-3">
                <CalendarCheck2 className="h-6 w-6 text-[#FF7A00]" strokeWidth={1.5} />
                <div>
                  <p className="type-kicker text-[#FF7A00]">Proactive Strategy</p>
                  <h3 className="type-h3 text-[#0B132B]">
                    Planned Preventative Maintenance (PPM)
                  </h3>
                </div>
              </div>
              <ul className="mt-6 space-y-3 border-t border-[#0B132B]/10 pt-5">
                {PLANNED_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#465066]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              data-reveal
              className="tafm-card-hover rounded-[4px] border border-white/10 bg-[#0B132B] p-8 text-[#F4F5F7]"
            >
              <div className="flex items-center gap-3">
                <Zap className="h-6 w-6 text-[#FF7A00]" strokeWidth={1.5} />
                <div>
                  <p className="type-kicker text-[#FF7A00]">Responsive Support</p>
                  <h3 className="type-h3 text-white">
                    Reactive Engineering &amp; Emergency Cover
                  </h3>
                </div>
              </div>
              <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                {REACTIVE_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#CBD2DE]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ScrollBatchScope>
      </section>

      {/* 6. Sectors Supported */}
      <section className="border-t border-white/10 bg-[#0B132B] py-20 text-[#F4F5F7] sm:py-24">
        <ScrollBatchScope className="tafm-container">
          <div data-reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="type-kicker text-[#8B96A7]">Sector Application</p>
              <h2 className="type-h2 mt-3 text-white">
                Where TAFM delivers {serviceTitle}
              </h2>
            </div>
            <Link href="/sectors" className="tafm-text-link text-sm text-[#CBD2DE]">
              All UK sectors
              <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredSectors.map((sector) => (
              <Link
                key={sector.id}
                href="/sectors"
                data-reveal
                className="tafm-card-hover group rounded-[4px] border border-white/10 bg-[#1C2541] p-6"
              >
                <span className="type-kicker text-[#FF7A00]">{sector.category}</span>
                <h3 className="mt-2 flex items-center justify-between text-base text-white">
                  <span>{sector.title}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#8B96A7] transition-colors group-hover:text-[#FF7A00]" />
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">
                  {sector.description}
                </p>
              </Link>
            ))}
          </div>
        </ScrollBatchScope>
      </section>

      {/* 7. TAFM CAFM Portal Section */}
      <section className="border-y border-white/10 bg-[#070D1F] py-20 text-[#F4F5F7] sm:py-24">
        <ScrollBatchScope className="tafm-container">
          <div data-reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="type-kicker text-[#FF7A00]">Digital Asset Governance</p>
              <h2 className="type-h2 mt-3 text-white">
                Real-Time TAFM CAFM &amp; Compliance Reporting
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">
                Every service visit, asset condition check, and statutory test is recorded and
                indexed inside the TAFM CAFM Portal.
              </p>
            </div>
            <Link href="/client-portal" className="btn-tafm-outline-dark shrink-0">
              Explore TAFM CAFM
              <ArrowRight className="h-4 w-4 text-[#FF7A00]" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CAFM_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  data-reveal
                  className="tafm-card-hover rounded-[4px] border border-white/10 bg-[#1C2541] p-6"
                >
                  <Icon className="h-5 w-5 text-[#FF7A00]" strokeWidth={1.5} />
                  <h3 className="mt-4 text-base text-white">{feat.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </ScrollBatchScope>
      </section>

      {/* 8. Service FAQs */}
      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container max-w-4xl">
          <p className="type-kicker text-[#FF7A00]">Technical &amp; Commercial FAQs</p>
          <h2 className="type-h2 mt-3 text-[#0B132B]">
            Frequently Asked Questions
          </h2>

          <div className="mt-8 divide-y divide-[#0B132B]/12 border-y border-[#0B132B]/12">
            {faqs.map((faq, idx) => {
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
