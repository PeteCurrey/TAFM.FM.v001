import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SECTORS } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'Sectors',
  description:
    'TAFM delivers tailored commercial, industrial, logistics, retail, healthcare, education, and public sector facilities management across the UK.',
};

export default function SectorsPage() {
  const primary = SECTORS.filter((s) => s.isPrimary);
  const specialist = SECTORS.filter((s) => !s.isPrimary);

  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
            <p className="type-kicker text-[#8B96A7]">Sectors</p>
          </div>
          <h1 className="type-display mt-5 max-w-[16ch] text-[#F4F5F7]">
            Built around how your estate operates.
          </h1>
          <p className="type-lead mt-6 max-w-[54ch] text-[#CBD2DE]">
            A plant outage carries different consequences across manufacturing lines, logistics
            depots, corporate offices, and clinical estates. TAFM matches engineering schedules to
            your operating reality.
          </p>
        </div>
      </section>

      <section className="bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container">
          <p className="type-kicker text-[#FF7A00]">Core Commercial &amp; Industrial Estates</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {primary.map((sector) => (
              <article
                key={sector.id}
                id={sector.id}
                className="scroll-mt-28 rounded-[4px] border border-white/10 bg-[#1C2541] p-8"
              >
                <span className="type-kicker text-[#8B96A7]">{sector.category}</span>
                <h2 className="type-h3 mt-2 text-white">{sector.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">
                  {sector.description}
                </p>
              </article>
            ))}
          </div>

          <p className="type-kicker mt-16 text-[#8B96A7]">Specialist Sectors</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {specialist.map((sector) => (
              <article
                key={sector.id}
                id={sector.id}
                className="scroll-mt-28 rounded-[4px] border border-white/10 bg-[#070D1F] p-6"
              >
                <span className="type-kicker text-[#FF7A00]">{sector.category}</span>
                <h3 className="mt-2 text-lg text-white">{sector.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#CBD2DE]">
                  {sector.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-14 flex flex-wrap items-center gap-4">
            <Link href="/contact" className="btn-tafm-primary">
              Request a Sector Proposal
              <ArrowRight className="btn-arrow h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
