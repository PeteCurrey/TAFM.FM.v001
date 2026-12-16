import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { EnquiryForm } from '@/components/contact/EnquiryForm';
import { TAFM_BRAND } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'Contact TAFM',
  description:
    'Request a facilities management proposal, site asset audit, or compliance review from TAFM.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="py-20 sm:py-28">
        <div className="tafm-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
              <p className="type-kicker text-[#8B96A7]">Contact TAFM</p>
            </div>
            <h1 className="type-display mt-5 text-[#F4F5F7]">
              Request a facilities management review.
            </h1>
            <p className="type-lead mt-6 max-w-[44ch] text-[#CBD2DE]">
              Every proposal starts with an asset survey rather than guesswork. Speak with our team
              about single-site or multi-region portfolio maintenance.
            </p>

            <ul className="mt-10 space-y-5 border-t border-white/10 pt-8 text-sm text-[#CBD2DE]">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                <div>
                  <p className="type-kicker text-[#8B96A7]">Operations &amp; Enquiries</p>
                  <a href={TAFM_BRAND.phone.href} className="mt-1 block text-base text-white hover:text-[#FF7A00]">
                    {TAFM_BRAND.phone.display}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                <div>
                  <p className="type-kicker text-[#8B96A7]">Email</p>
                  <a
                    href={`mailto:${TAFM_BRAND.emails.enquiries}`}
                    className="mt-1 block text-base text-white hover:text-[#FF7A00]"
                  >
                    {TAFM_BRAND.emails.enquiries}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                <div>
                  <p className="type-kicker text-[#8B96A7]">Coverage</p>
                  <p className="mt-1 text-base text-white">{TAFM_BRAND.coverageNote}</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm />
          </div>
        </div>
      </section>
    </div>
  );
}
