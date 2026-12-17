import type { Metadata } from 'next';
import { Phone, Mail } from 'lucide-react';
import { EnquiryForm } from '@/components/contact/EnquiryForm';
import { PageHero } from '@/components/layout/PageHero';
import { TAFM_BRAND } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'Log a Job',
  description:
    'Log a reactive facilities maintenance fault or urgent engineering attendance request with the TAFM operations desk.',
  alternates: { canonical: '/log-a-job' },
};

export default function LogAJobPage() {
  return (
    <div className="bg-[#0B132B] text-[#F4F5F7]">
      <PageHero
        variant="half"
        kicker="Operations Helpdesk"
        title="Log a Job."
        lead="Report an engineering fault, building fabric issue, or reactive attendance request directly to the TAFM operations desk."
        imageSrc="/images/efm/entirefm-plumbing-callout-arrival-2000w.webp"
        imageAlt="Engineer arriving for a reactive maintenance callout"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Log a Job' }]}
      />
      <section className="py-16 sm:py-24">
        <div className="tafm-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
              <p className="type-kicker text-[#FF7A00]">24/7 Reactive Triage</p>
            </div>
            <h2 className="type-heading mt-5 text-white">Submit a maintenance request.</h2>
            <p className="type-body mt-4 max-w-[44ch] text-[#CBD2DE]">
              Provide site details, priority level, and a clear description of the fault so our
              helpdesk can dispatch the right trade.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm">
              <a
                href={TAFM_BRAND.phone.href}
                className="flex items-center gap-3 text-white hover:text-[#FF7A00]"
              >
                <Phone className="h-4 w-4 text-[#FF7A00]" />
                <span>Urgent telephone triage: {TAFM_BRAND.phone.display}</span>
              </a>
              <a
                href={`mailto:${TAFM_BRAND.emails.helpdesk}`}
                className="flex items-center gap-3 text-[#CBD2DE] hover:text-[#FF7A00]"
              >
                <Mail className="h-4 w-4 text-[#FF7A00]" />
                <span>Helpdesk: {TAFM_BRAND.emails.helpdesk}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm />
          </div>
        </div>
      </section>
    </div>
  );
}
