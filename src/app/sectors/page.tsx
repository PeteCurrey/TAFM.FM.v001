import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SECTORS, TAFM_BRAND } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'Facilities Management Sectors UK',
  description:
    'TAFM delivers tailored commercial, industrial, logistics, retail, healthcare, education, and public sector facilities management across the UK.',
  alternates: { canonical: '/sectors' },
};

export default function SectorsPage() {
  const primary = SECTORS.filter((s) => s.isPrimary);
  const specialist = SECTORS.filter((s) => !s.isPrimary);

  return (
    <div className="bg-[#0B132B] text-[#F4F5F7]">
      {/* Full-Screen Cinematic Hero */}
      <section className="relative isolate flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#070D1F] pt-[var(--header-h)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20">
          <Image
            src="/images/tafm-london-commercial-estates.jpg"
            alt="UK commercial skyline and infrastructure maintained by TAFM"
            fill
            priority
            quality={95}
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div aria-hidden="true" className="hero-base-scrim pointer-events-none absolute inset-0 -z-10" />
        <div aria-hidden="true" className="hero-column-scrim pointer-events-none absolute inset-0 -z-10" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-44 bg-gradient-to-t from-[#0B132B] to-transparent"
        />

        <div className="tafm-container relative flex flex-1 flex-col justify-center py-16 sm:py-24">
          <div className="max-w-4xl">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-8 bg-[#FF7A00]" />
              <p className="type-kicker text-[#CBD2DE]">Sectors &amp; Estates</p>
            </div>
            <h1 className="type-display hero-text-shadow mt-5 text-[#F4F5F7]">
              Built around how your estate operates.
            </h1>
            <p className="type-lead hero-text-shadow mt-6 max-w-[52ch] text-[#CBD2DE]">
              A plant outage carries different consequences across manufacturing lines, logistics
              depots, corporate offices, and clinical estates. TAFM matches engineering schedules to
              your operating reality.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/contact" className="btn-tafm-primary">
                Request a Sector Proposal
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
              <a href={TAFM_BRAND.phone.href} className="btn-tafm-outline-dark">
                {TAFM_BRAND.phone.display}
              </a>
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/10 bg-[#070D1F]/65 backdrop-blur-md">
          <div className="tafm-container flex items-center justify-between py-4 text-xs uppercase tracking-[0.16em] text-[#8B96A7]">
            <span>13 UK Commercial, Industrial &amp; Public Sectors</span>
            <span className="hidden items-center gap-2 sm:inline-flex">
              Scroll <ArrowDown className="h-3.5 w-3.5 text-[#FF7A00]" />
            </span>
          </div>
        </div>
      </section>

      <section className="bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container">
          <p className="type-kicker text-[#FF7A00]">Core Commercial &amp; Industrial Estates</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {primary.map((sector) => (
              <Link
                key={sector.id}
                href={`/sectors/${
                  sector.id === 'commercial'
                    ? 'commercial-facilities-management'
                    : `${sector.id}-facilities-management`
                }`}
                className="tafm-card-hover group flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-8"
              >
                <div>
                  <span className="type-kicker text-[#8B96A7]">{sector.category}</span>
                  <h2 className="type-h3 mt-2 flex items-center justify-between text-white">
                    <span>{sector.title}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#8B96A7] group-hover:text-[#FF7A00]" />
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">
                    {sector.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <p className="type-kicker mt-16 text-[#8B96A7]">Specialist Sectors</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {specialist.map((sector) => (
              <article
                key={sector.id}
                id={sector.id}
                className="tafm-card-hover scroll-mt-28 rounded-[4px] border border-white/10 bg-[#070D1F] p-6"
              >
                <span className="type-kicker text-[#FF7A00]">{sector.category}</span>
                <h3 className="mt-2 text-lg text-white">{sector.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#CBD2DE]">
                  {sector.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
