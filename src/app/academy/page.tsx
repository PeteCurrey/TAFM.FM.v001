import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '@/components/layout/PageHero';

export const metadata: Metadata = {
  title: 'TAFM Academy',
  description:
    'Practical operational learning and facilities management fundamentals from TAFM.',
  alternates: { canonical: '/academy' },
};

const MODULES = [
  {
    code: '01',
    title: 'Hard FM vs Soft FM Boundaries',
    summary:
      'Understanding where building infrastructure (M&E, HVAC, gas, fabric) meets workplace services (cleaning, security, waste, grounds) and why coordinating both avoids access conflicts.',
  },
  {
    code: '02',
    title: 'SFG20 & Asset-Led PPM',
    summary:
      'Why generic maintenance templates leave compliance gaps, and how barcoded asset condition surveys build an accurate 52-week maintenance schedule.',
  },
  {
    code: '03',
    title: 'Contract Mobilisation & TUPE',
    summary:
      'Managing 30-to-90-day transitions from outgoing contractors without losing statutory certificates, asset history, or site-level continuity.',
  },
  {
    code: '04',
    title: 'Digital CAFM & Audit Readiness',
    summary:
      'Structuring job sheets, EICR reports, Gas Safe records, and ACOP L8 water logs against physical assets for immediate landlord or insurer inspection.',
  },
];

export default function AcademyPage() {
  return (
    <div className="bg-[#0B132B] text-[#F4F5F7]">
      <PageHero
        variant="half"
        kicker="Operational Learning"
        title="TAFM Academy."
        lead="Clear, practical guidance on facilities management operations, statutory governance, and estate mobilisation."
        imageSrc="/images/efm/entirefm-hvac-cassette-service-2000w.webp"
        imageAlt="Engineer servicing a commercial HVAC cassette unit"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Resources', href: '/resources' }, { label: 'Academy' }]}
      />

      <section className="bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container grid gap-6 md:grid-cols-2">
          {MODULES.map((m) => (
            <article key={m.code} className="rounded-[4px] border border-white/10 bg-[#1C2541] p-8">
              <span className="tabular-nums text-xs tracking-[0.2em] text-[#FF7A00]">
                Module {m.code}
              </span>
              <h2 className="type-h3 mt-3 text-white">{m.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">{m.summary}</p>
            </article>
          ))}
        </div>

        <div className="tafm-container mt-12">
          <Link href="/contact" className="btn-tafm-primary">
            Speak with a TAFM Account Director
            <ArrowRight className="btn-arrow h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
