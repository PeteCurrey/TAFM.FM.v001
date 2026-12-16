import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { TAFM_BRAND, UK_REGIONAL_NODES } from '@/data/tafm-data';
import { TafmFleetVan } from '@/components/brand/TafmFleetVan';

export const metadata: Metadata = {
  title: 'About TAFM',
  description:
    'Total Assured Facilities Management (TAFM) provides national UK facilities management through regional operations, ISO 9001 aligned quality governance, and dedicated account management.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
              <p className="type-kicker text-[#8B96A7]">About TAFM</p>
            </div>
            <h1 className="type-display mt-5 text-[#F4F5F7]">
              Total Assured Facilities Management.
            </h1>
            <p className="type-lead mt-6 max-w-[52ch] text-[#CBD2DE]">
              {TAFM_BRAND.description}
            </p>
          </div>
          <div className="group relative aspect-[16/10] overflow-hidden rounded-[4px] border border-white/10 lg:col-span-5">
            <TafmFleetVan sizes="(max-width: 1024px) 100vw, 40vw" />
          </div>
        </div>
      </section>

      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="type-kicker text-[#FF7A00]">Operating Model</p>
            <h2 className="type-h2 mt-3 text-[#0B132B]">
              National coverage, delivered through regional operations.
            </h2>
          </div>
          <div className="space-y-5 text-base leading-relaxed text-[#465066] lg:col-span-7">
            <p>
              TAFM coordinates single-site and multi-region commercial portfolios from a central
              operations desk, supported by mobile engineering teams working across the UK.
            </p>
            <p>
              Every client receives a named account manager, a defined escalation route, and full
              visibility of statutory compliance certificates, planned maintenance calendars, and
              reactive job history through the TAFM CAFM Portal.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container">
          <p className="type-kicker text-[#8B96A7]">UK Regional Footprint</p>
          <h2 className="type-h2 mt-3 text-white">Consistent standards across every region</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {UK_REGIONAL_NODES.map((node) => (
              <div
                key={node.id}
                className="rounded-[4px] border border-white/10 bg-[#1C2541] p-6"
              >
                <h3 className="text-lg text-white">{node.region}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD2DE]">{node.focus}</p>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <Link href="/contact" className="btn-tafm-primary">
              Speak with Our Team
              <ArrowRight className="btn-arrow h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
