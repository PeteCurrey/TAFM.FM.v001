import type { Metadata } from 'next';
import Link from 'next/link';
import { TAFM_BRAND } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Website terms of service for Total Assured Facilities Management (TAFM).',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="tafm-container py-20 sm:py-28">
        <p className="type-kicker text-[#FF7A00]">Legal</p>
        <h1 className="type-h2 mt-3 text-white">Terms of Service</h1>
        <div className="mt-8 max-w-[64ch] space-y-5 text-sm leading-relaxed text-[#CBD2DE]">
          <p>
            Information on this website is provided by {TAFM_BRAND.legalName} ({TAFM_BRAND.name})
            for general commercial guidance. All facilities management contracts, response SLAs, and
            statutory maintenance schedules are governed by written site agreements following an
            asset survey.
          </p>
          <p>
            Review our{' '}
            <Link href="/legal/terms-of-use" className="text-[#FF7A00] underline">
              Website Terms of Use
            </Link>
            ,{' '}
            <Link href="/legal/terms-of-business" className="text-[#FF7A00] underline">
              Standard Terms of Business
            </Link>
            , or visit the{' '}
            <Link href="/legal" className="text-[#FF7A00] underline">
              TAFM Legal, Data &amp; Governance Centre
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
