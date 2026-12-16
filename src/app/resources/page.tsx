import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, Calculator, ShieldCheck, GraduationCap, Compass } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Resources Hub',
  description:
    'TAFM facilities management resources: interactive PPM and compliance tools, statutory guidance, TAFM Academy, FM glossary, and The TAFM Lobby.',
  alternates: { canonical: '/resources' },
};

const RESOURCE_CARDS = [
  {
    title: 'Interactive FM Tools',
    href: '/tools',
    category: 'Planning & Diagnostics',
    desc: 'Build an SFG20-aligned PPM schedule, screen statutory compliance duties, and compare planned vs reactive maintenance.',
    icon: Calculator,
  },
  {
    title: 'Compliance Centre',
    href: '/compliance',
    category: 'Statutory Duties',
    desc: 'Clear guidance on Fire Risk Assessments, EICR fixed-wire testing, Emergency Lighting, Legionella ACOP L8, and Commercial Gas.',
    icon: ShieldCheck,
  },
  {
    title: 'The TAFM Lobby',
    href: '/lobby',
    category: 'Intelligence & Briefings',
    desc: 'Editorial briefings on estate governance, contract mobilisation, CAFM asset registers, and planned engineering.',
    icon: Compass,
  },
  {
    title: 'TAFM Academy',
    href: '/academy',
    category: 'Operational Learning',
    desc: 'Practical fundamentals on Hard vs Soft FM, SFG20 maintenance frameworks, and statutory audit readiness.',
    icon: GraduationCap,
  },
  {
    title: 'FM Glossary',
    href: '/glossary',
    category: 'Terminology',
    desc: 'Plain-English definitions for facilities management terms from ACOP L8 and BMS to SFG20 and TUPE.',
    icon: BookOpen,
  },
];

export default function ResourcesPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
            <p className="type-kicker text-[#FF7A00]">Resource Hub</p>
          </div>
          <h1 className="type-display mt-5 max-w-[16ch] text-white">
            Practical FM guidance and planning tools.
          </h1>
          <p className="type-lead mt-6 max-w-[54ch] text-[#CBD2DE]">
            Built for facilities managers, managing agents, and estate directors overseeing UK
            commercial property.
          </p>
        </div>
      </section>

      <section className="bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {RESOURCE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-7 transition-colors hover:border-[#FF7A00]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="type-kicker text-[#FF7A00]">{card.category}</span>
                    <Icon className="h-5 w-5 text-[#8B96A7] group-hover:text-[#FF7A00]" />
                  </div>
                  <h2 className="type-h3 mt-4 text-white">{card.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD2DE]">{card.desc}</p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#8B96A7] group-hover:text-white">
                  Open resource
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7A00]" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
