import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { VERIFIED_ACCREDITATIONS } from '@/data/tafm-data';
import { PageHero } from '@/components/layout/PageHero';

export const metadata: Metadata = {
  title: 'Suppliers & Partner Network',
  description:
    'Join the TAFM Partner Network: pre-qualified specialist trade contractors, OEMs, and compliance partners delivering across the UK.',
  alternates: { canonical: '/suppliers' },
};

export default function SuppliersPage() {
  return (
    <div className="bg-[#0B132B] text-[#F4F5F7]">
      <PageHero
        variant="full"
        kicker="Supply Chain & Partners"
        title="TAFM Partner Network."
        lead="We work alongside pre-qualified specialist trade contractors and OEMs across the UK, governed by clear technical standards and transparent job allocation."
        imageSrc="/images/efm/supplier-events-hero.jpg"
        imageAlt="TAFM supply chain and accredited partner engineering briefing"
        objectPosition="center 30%"
        primaryCta={{ label: 'Apply to Join Our Supply Chain', href: '/contact' }}
        secondaryCta={{ label: 'Supplier Portal Sign In', href: '/login' }}
      />

      <section className="bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container">
          <p className="type-kicker text-[#8B96A7]">Pre-Qualification Standards</p>
          <h2 className="type-h2 mt-3 text-white">Required trade &amp; safety credentials</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFIED_ACCREDITATIONS.map((acc) => (
              <div
                key={acc.id}
                className="rounded-[4px] border border-white/10 bg-[#1C2541] p-5"
              >
                <CheckCircle2 className="h-4 w-4 text-[#FF7A00]" />
                <h3 className="mt-3 text-base text-white">{acc.claim}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">
                  {acc.approvedWording}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
