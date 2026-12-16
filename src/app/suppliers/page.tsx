import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { VERIFIED_ACCREDITATIONS } from '@/data/tafm-data';
import { TafmFleetVan } from '@/components/brand/TafmFleetVan';

export const metadata: Metadata = {
  title: 'Suppliers & Partner Network',
  description:
    'Join the TAFM Partner Network: pre-qualified specialist trade contractors, OEMs, and compliance partners delivering across the UK.',
  alternates: { canonical: '/suppliers' },
};

export default function SuppliersPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="type-kicker text-[#FF7A00]">Supply Chain &amp; Partners</p>
            <h1 className="type-display mt-4 text-white">TAFM Partner Network.</h1>
            <p className="type-lead mt-5 max-w-[50ch] text-[#CBD2DE]">
              We work alongside pre-qualified specialist trade contractors and OEMs across the UK,
              governed by clear technical standards and transparent job allocation.
            </p>
            <div className="mt-8">
              <Link href="/contact" className="btn-tafm-primary">
                Apply to Join Our Supply Chain
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="group relative aspect-[16/10] overflow-hidden rounded-[4px] border border-white/10 lg:col-span-5">
            <TafmFleetVan sizes="(max-width: 1024px) 100vw, 40vw" />
          </div>
        </div>
      </section>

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
