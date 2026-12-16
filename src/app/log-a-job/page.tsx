import type { Metadata } from 'next';
import { Phone, Mail } from 'lucide-react';
import { EnquiryForm } from '@/components/contact/EnquiryForm';
import { TAFM_BRAND } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'Log a Job',
  description:
    'Log a reactive facilities maintenance fault or urgent engineering attendance request with the TAFM operations desk.',
  alternates: { canonical: '/log-a-job' },
};

export default function LogAJobPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="py-20 sm:py-28">
        <div className="tafm-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
              <p className="type-kicker text-[#FF7A00]">Operations Helpdesk</p>
            </div>
            <h1 className="type-display mt-5 text-white">Log a Job.</h1>
            <p className="type-lead mt-5 max-w-[44ch] text-[#CBD2DE]">
              Report an engineering fault, building fabric issue, or reactive attendance request
              directly to the TAFM operations desk.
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
