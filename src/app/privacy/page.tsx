import type { Metadata } from 'next';
import { TAFM_BRAND } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy policy for Total Assured Facilities Management (TAFM).',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="tafm-container py-20 sm:py-28">
        <p className="type-kicker text-[#FF7A00]">Legal</p>
        <h1 className="type-h2 mt-3 text-white">Privacy Policy</h1>
        <div className="mt-8 max-w-[64ch] space-y-5 text-sm leading-relaxed text-[#CBD2DE]">
          <p>
            {TAFM_BRAND.legalName} ({TAFM_BRAND.name}) processes business contact details submitted
            through this website solely to respond to facilities management enquiries, prepare
            asset survey proposals, and administer contracted services.
          </p>
          <p>
            We do not sell or share enquiry data with third-party marketing brokers. For data
            access or deletion requests, contact {TAFM_BRAND.emails.enquiries}.
          </p>
        </div>
      </section>
    </div>
  );
}
