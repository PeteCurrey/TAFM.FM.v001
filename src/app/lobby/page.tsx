import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'The TAFM Lobby',
  description:
    'Briefings, technical insights, and estate governance guidance from Total Assured Facilities Management (TAFM).',
  alternates: { canonical: '/lobby' },
};

const BRIEFINGS = [
  {
    tag: 'Governance',
    title: 'Why every TAFM contract starts with a physical asset survey',
    excerpt:
      'Pricing or scheduling maintenance without verifying installed plant leads to missed statutory tests and unexpected reactive charges.',
    href: '/approach',
  },
  {
    tag: 'Compliance',
    title: 'Consolidating EICR, Gas Safe, and ACOP L8 into one calendar',
    excerpt:
      'How single-point CAFM archiving removes the blind spots created when multiple trade contractors hold separate certificates.',
    href: '/compliance',
  },
  {
    tag: 'Operations',
    title: 'Coordinating Hard FM and Soft FM access windows',
    excerpt:
      'Aligning invasive plant servicing, high-level drone surveys, and daily workplace cleaning around live commercial occupancy.',
    href: '/services',
  },
];

export default function LobbyPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <p className="type-kicker text-[#FF7A00]">Briefings &amp; Insights</p>
          <h1 className="type-display mt-4 max-w-[16ch] text-white">The TAFM Lobby.</h1>
          <p className="type-lead mt-5 max-w-[52ch] text-[#CBD2DE]">
            Operational briefings on compliance governance, planned engineering, and multi-site
            estate management across the UK.
          </p>
        </div>
      </section>

      <section className="bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container grid gap-6 md:grid-cols-3">
          {BRIEFINGS.map((b) => (
            <Link
              key={b.title}
              href={b.href}
              className="group flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-7 transition-colors hover:border-[#FF7A00]"
            >
              <div>
                <span className="type-kicker text-[#FF7A00]">{b.tag}</span>
                <h2 className="type-h3 mt-3 text-white">{b.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">{b.excerpt}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#8B96A7] group-hover:text-white">
                Read more
                <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
