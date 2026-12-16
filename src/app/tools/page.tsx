import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  Calculator,
  CalendarCheck,
  Layers,
  Scan,
  ShieldCheck,
  TrendingUp,
  Wrench,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Interactive FM Tools',
  description:
    'Free TAFM engineering and facilities management planning tools with AI plant scanning, branded PDF specifications, and email reporting.',
  alternates: { canonical: '/tools' },
};

const TOOLS = [
  {
    title: 'AI Asset Scanner',
    href: '/tools/asset-scanner',
    tag: 'AI Vision + SFG20',
    desc: 'Upload a plant nameplate photo or compliance certificate to identify equipment and match SFG20 maintenance regimes.',
    icon: Scan,
  },
  {
    title: 'PPM Schedule Builder',
    href: '/tools/ppm-schedule-builder',
    tag: 'Asset-Led Matrix',
    desc: 'Select installed plant to generate a 52-week SFG20 planned maintenance schedule with CSV and branded PDF export.',
    icon: Wrench,
  },
  {
    title: 'FM Compliance Checker',
    href: '/tools/compliance-checker',
    tag: '10 Statutory Regimes',
    desc: 'Screen your commercial estate across Fire, EICR, Gas Safe, Legionella ACOP L8, F-Gas, LOLER, and Asbestos duties.',
    icon: ShieldCheck,
  },
  {
    title: 'FM Building Health Check',
    href: '/tools/fm-health-check',
    tag: '7-Area Diagnostic',
    desc: 'Score documentation readiness, planned maintenance coverage, and reactive triage to pinpoint operational risk.',
    icon: Activity,
  },
  {
    title: 'PPM Cost Estimator',
    href: '/tools/ppm-estimator',
    tag: 'Budget Model + AI',
    desc: 'Model indicative annual maintenance expenditure ranges by floor area, building complexity, and service intensity.',
    icon: Calculator,
  },
  {
    title: 'FM ROI / TCO Calculator',
    href: '/tools/fm-roi-calculator',
    tag: 'Planned vs Reactive',
    desc: 'Compare reactive-only emergency spend against a structured SFG20 planned maintenance programme.',
    icon: TrendingUp,
  },
  {
    title: 'Asset Lifecycle & CAPEX Planner',
    href: '/tools/capex-planner',
    tag: '10-Year Forecast + AI',
    desc: 'Forecast rolling 10-year capital plant replacement budgets across boilers, chillers, AHUs, switchgear, and roofs.',
    icon: Layers,
  },
  {
    title: 'Statutory Compliance Calendar',
    href: '/tools/compliance-calendar',
    tag: 'ICS + PDF Export',
    desc: 'Generate a 12-month statutory inspection roadmap with one-click .ics calendar export and branded PDF pack.',
    icon: CalendarCheck,
  },
];

export default function ToolsPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
            <p className="type-kicker text-[#FF7A00]">Free Engineering Suite</p>
          </div>
          <h1 className="type-display mt-5 max-w-[16ch] text-white">
            TAFM Engineering &amp; Planning Tools.
          </h1>
          <p className="type-lead mt-6 max-w-[54ch] text-[#CBD2DE]">
            Every tool delivers instant on-screen analysis, a downloadable branded TAFM PDF
            specification, and optional email delivery to your team.
          </p>
        </div>
      </section>

      <section className="bg-[#0B132B] py-16 sm:py-24">
        <div className="tafm-container grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="tafm-card-hover group flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="type-kicker text-[#FF7A00]">{tool.tag}</span>
                    <Icon className="h-5 w-5 text-[#8B96A7] transition-colors group-hover:text-[#FF7A00]" />
                  </div>
                  <h2 className="mt-4 text-xl text-white">{tool.title}</h2>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#CBD2DE]">{tool.desc}</p>
                </div>

                <span className="mt-6 inline-flex items-center gap-1.5 border-t border-white/10 pt-4 text-xs uppercase tracking-[0.14em] text-[#8B96A7] group-hover:text-white">
                  Launch tool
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
