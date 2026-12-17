import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { APPROACH_PILLARS } from '@/data/tafm-data';
import { PageHero } from '@/components/layout/PageHero';

export const metadata: Metadata = {
  title: 'Our Approach',
  description:
    'How TAFM mobilises commercial estates: physical asset surveys, SFG20-aligned 52-week PPM calendars, and digital CAFM compliance records.',
  alternates: { canonical: '/approach' },
};

const MOBILISATION_STEPS = [
  {
    step: '01',
    title: 'Physical Asset Condition Audit',
    body: 'Every contract begins on site. We barcode-tag physical plant, record make, model, and serial numbers into the TAFM CAFM Portal, and identify historic compliance gaps before pricing or scheduling.',
  },
  {
    step: '02',
    title: 'SFG20 52-Week Planning',
    body: 'Each maintainable asset is mapped against SFG20 task definitions and statutory testing intervals, creating a 52-week calendar tailored to your building access windows.',
  },
  {
    step: '03',
    title: 'Structured 30-to-90-Day Mobilisation',
    body: 'Health and safety risk assessments, TUPE consultations where relevant, contractor onboarding, and outgoing provider handovers are managed so no statutory certificate lapses.',
  },
  {
    step: '04',
    title: 'Evidenced Delivery & Reporting',
    body: 'Certificates, engineer job sheets, and photographic evidence are archived against the asset in the TAFM CAFM Portal, ready for immediate landlord or insurer auditing.',
  },
];

export default function ApproachPage() {
  return (
    <div className="bg-[#0B132B] text-[#F4F5F7]">
      <PageHero
        variant="full"
        kicker="Our Approach"
        title="A smarter approach to facilities management."
        lead="Fragmented supply creates compliance gaps between providers who each assume someone else holds the certificate. TAFM brings engineering, compliance, and accountability into one structured programme."
        imageSrc="/images/efm/entirefm-switchroom-survey-2000w.webp"
        imageAlt="TAFM engineers conducting a physical switchroom asset survey"
        primaryCta={{ label: 'Explore Services', href: '/services' }}
        secondaryCta={{ label: 'Client Portal', href: '/login' }}
      />

      {/* 3 Pillars */}
      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container">
          <div className="grid gap-8 md:grid-cols-3">
            {APPROACH_PILLARS.map((p) => (
              <div
                key={p.number}
                className="rounded-[4px] border border-[#0B132B]/12 bg-white p-8"
              >
                <span className="tabular-nums text-xs tracking-[0.2em] text-[#FF7A00]">
                  {p.number}
                </span>
                <h2 className="type-h3 mt-4 text-[#0B132B]">{p.title}</h2>
                <p className="mt-2 text-sm text-[#0B132B]">{p.summary}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#465066]">{p.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Stage Mobilisation */}
      <section className="bg-[#0B132B] py-20 sm:py-28">
        <div className="tafm-container">
          <p className="type-kicker text-[#8B96A7]">Mobilisation &amp; Governance</p>
          <h2 className="type-h2 mt-3 max-w-2xl text-white">
            From asset survey to Day 1 operational ownership
          </h2>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {MOBILISATION_STEPS.map((item) => (
              <div
                key={item.step}
                className="border-t border-[#FF7A00]/60 bg-[#1C2541] p-6"
              >
                <span className="tabular-nums text-sm text-[#FF7A00]">{item.step}</span>
                <h3 className="mt-3 text-lg text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <Link href="/contact" className="btn-tafm-primary">
              Book an Asset Survey
              <ArrowRight className="btn-arrow h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
