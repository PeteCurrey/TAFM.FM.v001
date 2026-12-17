import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { DRONE_SERVICES } from '@/data/tafm-services-data';
import { PageHero } from '@/components/layout/PageHero';

export const metadata: Metadata = {
  title: 'Commercial Drone Building & Roof Inspections',
  description:
    'TAFM commercial drone inspections, roof and facade surveys, thermal imaging, solar PV checks, and 3D reality capture.',
  alternates: { canonical: '/services/drone-services' },
};

export default function DroneServicesPage() {
  const items = Object.values(DRONE_SERVICES);

  return (
    <div className="bg-[#0B132B] text-[#F4F5F7]">
      <PageHero
        variant="half"
        kicker="Specialist Access & Aerial Surveys"
        title="TAFM Drone Inspection Services."
        lead="Safe, repeatable high-level building surveys, radiometric thermal diagnostics, and 3D asset capture without scaffolding or operational disruption."
        imageSrc="/images/tafm-london-aerial-survey.webp"
        imageAlt="CAA-certified commercial drone aerial building inspection"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Drone Services' },
        ]}
        primaryCta={{ label: 'Schedule a Drone Survey', href: '/contact' }}
      />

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
