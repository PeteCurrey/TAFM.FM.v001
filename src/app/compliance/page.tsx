import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { COMPLIANCE_GUIDES } from '@/data/tafm-services-data';

export const metadata: Metadata = {
  title: 'Facilities & Statutory Compliance Management',
  description:
    'TAFM statutory facilities management compliance guides covering Fire Risk Assessments, EICR fixed-wire testing, Emergency Lighting, Legionella ACOP L8, and Commercial Gas.',
  alternates: { canonical: '/compliance' },
};

export default function CompliancePage() {
  const guides = Object.values(COMPLIANCE_GUIDES);

  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
            <p className="type-kicker text-[#FF7A00]">Statutory Governance</p>
          </div>
          <h1 className="type-display mt-5 max-w-[16ch] text-[#F4F5F7]">
            TAFM Compliance Centre.
          </h1>
          <p className="type-lead mt-6 max-w-[54ch] text-[#CBD2DE]">
            Statutory testing, certification, and inspection records held in one calendar inside the
            TAFM CAFM Portal rather than split across multiple contractors.
          </p>
        </div>
      </section>

      <section className="bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => (
            <Link
              key={g.slug}
              href={`/compliance/${g.slug}`}
              className="group flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-7 transition-colors hover:border-[#FF7A00]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="type-kicker text-[#FF7A00]">{g.frequency}</span>
                  <ShieldCheck className="h-4 w-4 text-[#8B96A7]" />
                </div>
                <h2 className="type-h3 mt-3 text-white group-hover:text-[#FF7A00]">{g.title}</h2>
                <p className="mt-2 text-xs text-[#8B96A7]">{g.regulation}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">{g.summary}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#8B96A7] group-hover:text-white">
                Read statutory duties
                <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7A00]" />
              </span>
            </Link>
          ))}
        </div>

        <div className="tafm-container mt-14">
          <Link href="/tools#compliance-checker" className="btn-tafm-primary">
            Run Interactive Compliance Checker
            <ArrowRight className="btn-arrow h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
