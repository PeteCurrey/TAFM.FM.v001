import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { LOCATION_DETAILS } from '@/data/tafm-sectors-locations';
import { TAFM_BRAND, UK_REGIONAL_NODES } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'National UK Locations & Regional Operations',
  description:
    'TAFM provides national UK facilities management coverage delivered through regional mobile engineering operations.',
  alternates: { canonical: '/locations' },
};

export default function LocationsPage() {
  const cities = Object.values(LOCATION_DETAILS);

  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
            <p className="type-kicker text-[#FF7A00]">National Coverage</p>
          </div>
          <h1 className="type-display mt-5 max-w-[16ch] text-white">
            National coverage, delivered through regional operations.
          </h1>
          <p className="type-lead mt-6 max-w-[54ch] text-[#CBD2DE]">
            {TAFM_BRAND.coverageNote} Mobile engineering teams operate across UK regions with
            priority-banded response times agreed per site.
          </p>
        </div>
      </section>

      <section className="bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container">
          <p className="type-kicker text-[#8B96A7]">Key Commercial Centres</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cities.map((c) => (
              <Link
                key={c.slug}
                href={`/locations/${c.slug}`}
                className="group flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-7 transition-colors hover:border-[#FF7A00]"
              >
                <div>
                  <span className="type-kicker text-[#FF7A00]">{c.region}</span>
                  <h2 className="type-h3 mt-2 text-white group-hover:text-[#FF7A00]">{c.city}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">{c.intro}</p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#8B96A7] group-hover:text-white">
                  Regional operating profile
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7A00]" />
                </span>
              </Link>
            ))}
          </div>

          <p className="type-kicker mt-16 text-[#8B96A7]">All UK Regions Covered</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {UK_REGIONAL_NODES.map((node) => (
              <div
                key={node.id}
                className="flex items-start gap-3 rounded-[4px] border border-white/10 bg-[#070D1F] p-5"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                <div>
                  <h3 className="text-base text-white">{node.region}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#8B96A7]">{node.focus}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <Link href="/contact" className="btn-tafm-primary">
              Discuss Multi-Site Coverage
              <ArrowRight className="btn-arrow h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
