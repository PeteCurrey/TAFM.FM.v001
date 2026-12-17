import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { EnquiryForm } from '@/components/contact/EnquiryForm';
import { PageHero } from '@/components/layout/PageHero';
import { TAFM_BRAND } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'Contact TAFM',
  description:
    'Request a facilities management proposal, site asset audit, or compliance review from TAFM.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <div className="bg-[#0B132B] text-[#F4F5F7]">
      <PageHero
        variant="half"
        kicker="Contact TAFM"
        title="Request a facilities management review."
        lead="Every proposal starts with an asset survey rather than guesswork. Speak with our team about single-site or multi-region portfolio maintenance."
        imageSrc="/images/efm/entirefm-totem-headquarters-2000w.webp"
        imageAlt="Commercial headquarters exterior"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
      />
      <section className="py-16 sm:py-24">
        <div className="tafm-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
              <p className="type-kicker text-[#8B96A7]">Direct Channels</p>
            </div>
            <h2 className="type-heading mt-5 text-[#F4F5F7]">
              Speak with our operations team.
            </h2>
            <p className="type-body mt-4 max-w-[44ch] text-[#CBD2DE]">
              Share your property details and current compliance requirements. We respond to all
              portfolio enquiries within one business day.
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
