import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { PageHero } from '@/components/layout/PageHero';
import { LEGAL_CATEGORIES, LEGAL_CONFIG } from '@/config/legal';
import { LEGAL_POLICIES } from '@/lib/legal/legal-content-registry';
import {
  ShieldCheck,
  Globe,
  Cpu,
  Building2,
  Truck,
  Scale,
  Leaf,
  Users,
  ArrowRight,
  FileText,
  Lock,
  CheckCircle2,
} from 'lucide-react';

export const metadata: Metadata = {
  title: { absolute: 'Legal, Data & Governance Centre | TAFM' },
  description:
    'Authoritative UK legal policies, UK GDPR privacy notices, responsible AI transparency, client terms, contractor standards, and corporate governance for TAFM.',
  alternates: {
    canonical: 'https://www.tafm.co.uk/legal',
  },
};

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Globe,
  ShieldCheck,
  Cpu,
  Building2,
  Truck,
  Scale,
  Leaf,
  Users,
};

export default function LegalHubPage() {
  return (
    <div className="bg-slate-50 text-slate-900">
      <PageHero
        variant="half"
        kicker="Corporate Trust & Statutory Governance"
        title="Legal, Data & Governance Centre"
        lead="The authoritative legal, privacy, technology ethics, and compliance framework governing TAFM operations, client contracts, contractor networks, and digital CAFM platforms."
        imageSrc="/images/efm/entirefm-corporate-corridor-2000w.webp"
        imageAlt="TAFM corporate governance and commercial estate management"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Legal & Governance' }]}
      />

      {/* Quick Category Jump Bar */}
      <section className="border-b border-white/10 bg-[#070D1F] py-4 text-white">
        <div className="tafm-container flex flex-wrap gap-2">
          {LEGAL_CATEGORIES.map((cat) => (
            <a
              key={cat.id}
              href={`#${cat.slug}`}
              className="rounded-sm border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-normal text-slate-200 transition-colors hover:border-[#FF7A00]/60 hover:bg-white/10 hover:text-white"
            >
              {cat.title}
            </a>
          ))}
        </div>
      </section>

      {/* Statutory Trust & Entity Summary Bar */}
      <section className="border-b border-slate-200 bg-white py-6">
        <div className="tafm-container">
          <div className="grid gap-4 text-xs text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D96500]" />
              <div>
                <span className="block font-normal text-slate-900">UK Legal Entity</span>
                <span>{LEGAL_CONFIG.tradingStatement}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D96500]" />
              <div>
                <span className="block font-normal text-slate-900">Company Registration</span>
                <span>No. {LEGAL_CONFIG.companyNumber} (England &amp; Wales)</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#D96500]" />
              <div>
                <span className="block font-normal text-slate-900">Data Protection Officer</span>
                <a
                  href={`mailto:${LEGAL_CONFIG.dataProtectionOfficer.email}`}
                  className="text-[#D96500] hover:underline"
                >
                  {LEGAL_CONFIG.dataProtectionOfficer.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D96500]" />
              <div>
                <span className="block font-normal text-slate-900">Supervisory Authority</span>
                <span>Information Commissioner’s Office (ICO)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Policy Sections */}
      <section className="py-12 sm:py-16">
        <div className="tafm-container space-y-16">
          {LEGAL_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.iconName] || ShieldCheck;
            const policies = category.policySlugs
              .map((slug) => LEGAL_POLICIES[slug])
              .filter(Boolean);

            return (
              <div key={category.id} id={category.slug} className="scroll-mt-24">
                <div className="flex items-start gap-3.5 border-b border-slate-200 pb-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#D96500]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-light text-slate-900 sm:text-2xl">
                      {category.title}
                    </h2>
                    <p className="mt-1 max-w-3xl text-sm text-slate-600">{category.description}</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {policies.map((policy) => (
                    <Link
                      key={policy.slug}
                      href={`/legal/${policy.slug}`}
                      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF7A00] hover:shadow-md"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-normal uppercase tracking-wider text-[#D96500]">
                            v{policy.version}
                          </span>
                          <span className="text-[11px] text-slate-600">
                            Updated {policy.effectiveDate}
                          </span>
                        </div>

                        <h3 className="text-base font-light text-slate-900 group-hover:text-[#D96500]">
                          {policy.title}
                        </h3>

                        <p className="line-clamp-3 text-xs leading-relaxed text-slate-600">
                          {policy.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center gap-1.5 border-t border-slate-100 pt-4 text-xs font-normal text-[#D96500]">
                        <span>Read Full Policy</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
