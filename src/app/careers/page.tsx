import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Mail } from 'lucide-react';
import { TAFM_BRAND } from '@/data/tafm-data';

export const metadata: Metadata = {
  title: 'Careers',
  description:
    'Careers at TAFM (Total Assured Facilities Management): engineering, operations coordination, and account management roles across the UK.',
  alternates: { canonical: '/careers' },
};

const DISCIPLINES = [
  'Mobile Commercial HVAC & Refrigeration Engineers',
  'NICEIC Approved Electrical & Testing Engineers',
  'Commercial Gas & Mechanical Technicians',
  'Operations Desk & CAFM Coordinators',
  'Account Managers & Contract Mobilisation Leads',
];

export default function CareersPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <p className="type-kicker text-[#FF7A00]">Careers at TAFM</p>
          <h1 className="type-display mt-4 max-w-[16ch] text-white">
            Build your career with TAFM.
          </h1>
          <p className="type-lead mt-5 max-w-[52ch] text-[#CBD2DE]">
            We work with qualified engineers, operations coordinators, and account leaders who take
            pride in high technical standards and reliable client delivery.
          </p>
        </div>
      </section>

      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="type-kicker text-[#465066]">Core Disciplines</p>
            <h2 className="type-h2 mt-3 text-[#0B132B]">Where we recruit nationwide</h2>
            <ul className="mt-8 space-y-3">
              {DISCIPLINES.map((role) => (
                <li
                  key={role}
                  className="rounded-[4px] border border-[#0B132B]/12 bg-white p-4 text-sm text-[#0B132B]"
                >
                  {role}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[4px] bg-[#0B132B] p-8 text-white lg:col-span-5">
            <p className="type-kicker text-[#FF7A00]">Direct Applications</p>
            <h3 className="type-h3 mt-3 text-white">Send your CV or trade profile</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">
              Email your CV, location, and core qualifications directly to our recruitment team.
            </p>
            <a
              href={`mailto:${TAFM_BRAND.emails.careers}`}
              className="mt-6 inline-flex items-center gap-2.5 text-base text-[#FF7A00] hover:underline"
            >
              <Mail className="h-4 w-4" />
              {TAFM_BRAND.emails.careers}
            </a>
            <div className="mt-8">
              <Link href="/contact" className="btn-tafm-primary">
                General Enquiries
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
