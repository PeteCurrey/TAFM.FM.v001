import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { DRONE_SERVICES } from '@/data/tafm-services-data';

export const metadata: Metadata = {
  title: 'Commercial Drone Building & Roof Inspections',
  description:
    'TAFM commercial drone inspections, roof and facade surveys, thermal imaging, solar PV checks, and 3D reality capture.',
  alternates: { canonical: '/services/drone-services' },
};

export default function DroneServicesPage() {
  const items = Object.values(DRONE_SERVICES);

  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
            <p className="type-kicker text-[#FF7A00]">Specialist Access &amp; Aerial Surveys</p>
          </div>
          <h1 className="type-display mt-5 max-w-[16ch] text-[#F4F5F7]">
            TAFM Drone Inspection Services.
          </h1>
          <p className="type-lead mt-6 max-w-[54ch] text-[#CBD2DE]">
            Safe, repeatable high-level building surveys, radiometric thermal diagnostics, and 3D
            asset capture without scaffolding or operational disruption.
          </p>
        </div>
      </section>

      <section className="bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={`/services/drone-services/${item.slug}`}
              className="group flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-6 transition-colors hover:border-[#FF7A00]"
            >
              <div>
                <h2 className="text-lg text-white group-hover:text-[#FF7A00]">{item.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#CBD2DE]">{item.headline}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#8B96A7] group-hover:text-white">
                View scope
                <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7A00]" />
              </span>
            </Link>
          ))}
        </div>

        <div className="tafm-container mt-14">
          <Link href="/contact" className="btn-tafm-primary">
            Book an Aerial Survey
            <ArrowRight className="btn-arrow h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
