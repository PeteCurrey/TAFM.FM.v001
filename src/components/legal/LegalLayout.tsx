'use client';

import React from 'react';
import Link from 'next/link';
import { PageHero } from '@/components/layout/PageHero';
import { LegalToc, TocItem } from './LegalToc';
import { LegalContactCard } from './LegalContactCard';
import { LegalPrintButton } from './LegalPrintButton';
import { ShieldCheck, Calendar, FileText, ArrowRight } from 'lucide-react';
import { LEGAL_CONFIG } from '@/config/legal';

export interface LegalLayoutProps {
  title: string;
  eyebrow?: string;
  categorySlug?: string;
  categoryTitle?: string;
  summary: string;
  effectiveDate: string;
  version: string;
  tocItems: TocItem[];
  relatedPolicies?: Array<{ title: string; href: string; description?: string }>;
  keyTakeaways?: string[];
  children: React.ReactNode;
}

export function LegalLayout({
  title,
  eyebrow = 'Legal, Data & Governance',
  categorySlug,
  categoryTitle,
  summary,
  effectiveDate,
  version,
  tocItems,
  relatedPolicies = [],
  keyTakeaways = [],
  children,
}: LegalLayoutProps) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Legal & Governance', href: '/legal' },
    ...(categoryTitle && categorySlug
      ? [{ label: categoryTitle, href: `/legal#${categorySlug}` }]
      : []),
    { label: title },
  ];

  return (
    <div className="bg-slate-50 text-slate-900">
      <div className="print:hidden">
        <PageHero
          variant="half"
          kicker={eyebrow}
          title={title}
          lead={summary}
          imageSrc="/images/efm/entirefm-corporate-corridor-2000w.webp"
          imageAlt="TAFM corporate governance and commercial estate management"
          breadcrumbs={breadcrumbs}
        />
      </div>

      {/* Document Metadata & Summary at a Glance */}
      <section className="border-b border-slate-200 bg-[#070D1F] py-6 text-white">
        <div className="tafm-container space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#FF7A00]" />
                <span>
                  Effective: <strong className="font-normal text-white">{effectiveDate}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#FF7A00]" />
                <span>
                  Document Version: <strong className="font-normal text-white">{version}</strong>
                </span>
              </div>
            </div>
            <div className="print:hidden">
              <LegalPrintButton />
            </div>
          </div>

          {keyTakeaways.length > 0 && (
            <div className="rounded-xl border border-[#FF7A00]/30 bg-[#0B132B]/70 p-5 sm:p-6">
              <p className="flex items-center gap-2 text-xs font-normal uppercase tracking-wider text-[#FF7A00]">
                <ShieldCheck className="h-4 w-4" />
                Summary at a Glance
              </p>
              <ul className="mt-3 grid gap-2 text-xs text-slate-200 sm:grid-cols-2 lg:grid-cols-3">
                {keyTakeaways.map((takeaway, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF7A00]" />
                    <span className="leading-normal">{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Content Layout */}
      <section className="py-12 sm:py-16">
        <div className="tafm-container">
          <div className="grid gap-12 lg:grid-cols-[1fr_300px] xl:grid-cols-[1fr_340px]">
            {/* Main Policy Body */}
            <article className="min-w-0 max-w-4xl">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10 lg:p-12">
                <div className="legal-prose space-y-10 text-[15px] leading-relaxed text-slate-700 sm:text-base">
                  {children}
                </div>

                {/* Closing Corporate Authority Statement */}
                <div className="mt-12 rounded-xl border border-slate-100 bg-slate-50 p-6 text-xs leading-relaxed text-slate-500">
                  <p className="font-light text-slate-700">
                    Authorised by: TAFM Legal, Risk &amp; Compliance Committee
                  </p>
                  <p className="mt-1">
                    Operating Company: {LEGAL_CONFIG.tradingStatement}. Registered in{' '}
                    {LEGAL_CONFIG.statutoryJurisdiction} (Company No. {LEGAL_CONFIG.companyNumber}).
                  </p>
                  <p className="mt-1">
                    This policy is formally reviewed annually and immediately following any statutory or
                    operational changes.
                  </p>
                </div>
              </div>

              {/* Contact Card */}
              <LegalContactCard />

              {/* Related Policies Grid */}
              {relatedPolicies.length > 0 && (
                <div className="mt-12 border-t border-slate-200 pt-8 print:hidden">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-light text-slate-900">
                      Related Governance Policies
                    </h3>
                    <Link
                      href="/legal"
                      className="inline-flex items-center gap-1 text-xs font-normal text-[#D96500] hover:underline"
                    >
                      View Legal Centre
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {relatedPolicies.map((p) => (
                      <Link
                        key={p.href}
                        href={p.href}
                        className="group rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-[#FF7A00] hover:shadow-xs"
                      >
                        <p className="text-sm font-normal text-slate-900 group-hover:text-[#D96500]">
                          {p.title}
                        </p>
                        {p.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {p.description}
                          </p>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </article>

            {/* Sticky Table of Contents */}
            <aside className="print:hidden">
              <LegalToc items={tocItems} />
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
