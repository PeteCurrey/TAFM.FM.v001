import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { TAFM_BRAND } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'Client Portal (TAFM CAFM)',
  description:
    'The TAFM CAFM Portal gives estate teams real-time visibility of asset registers, 52-week PPM calendars, statutory certificates, and reactive job status.',
  alternates: { canonical: '/client-portal' },
};

const PORTAL_CAPABILITIES = [
  'Barcoded physical asset register with make, model, and serial history',
  'Live 52-week SFG20 Planned Preventative Maintenance calendar',
  'Digital archive of EICR, Gas Safe, ACOP L8, F-Gas, and Fire certificates',
  'Reactive ticket tracking with priority-band response visibility',
  'Multi-site portfolio compliance summaries for managing agents and landlords',
];

export default function ClientPortalPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <p className="type-kicker text-[#FF7A00]">Technology &amp; Transparency</p>
          <h1 className="type-display mt-4 max-w-[16ch] text-white">
            TAFM CAFM Client Portal.
          </h1>
          <p className="type-lead mt-5 max-w-[52ch] text-[#CBD2DE]">
            Every job sheet, compliance certificate, and asset record held in one place, accessible
            to your facilities team whenever an audit or landlord review arrives.
          </p>
        </div>
      </section>

      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="type-kicker text-[#465066]">Portal Capabilities</p>
            <h2 className="type-h2 mt-3 text-[#0B132B]">Built around asset-level evidence</h2>
            <ul className="mt-8 space-y-3">
              {PORTAL_CAPABILITIES.map((cap) => (
                <li
                  key={cap}
                  className="flex items-start gap-3 rounded-[4px] border border-[#0B132B]/12 bg-white p-4 text-sm text-[#0B132B]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[4px] bg-[#0B132B] p-8 text-white lg:col-span-5">
            <p className="type-kicker text-[#FF7A00]">Existing Clients</p>
            <h3 className="type-h3 mt-3 text-white">Need portal access or onboarding?</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">
              Contact your named TAFM account manager or our operations desk at{' '}
              {TAFM_BRAND.emails.helpdesk} for client credentials and multi-site permissions.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-tafm-primary">
                Request Portal Onboarding
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
              <Link href="/log-a-job" className="btn-tafm-outline-dark">
                Log a Job
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
