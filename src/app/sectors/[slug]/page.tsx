import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SECTOR_DETAILS } from '@/data/tafm-sectors-locations';

export function generateStaticParams() {
  return Object.keys(SECTOR_DETAILS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sector = SECTOR_DETAILS[slug];
  if (!sector) return { title: 'Sector Not Found' };
  return { title: sector.title, description: sector.intro };
}

export default async function SectorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sector = SECTOR_DETAILS[slug];
  if (!sector) notFound();

  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <Link href="/sectors" className="type-kicker text-[#FF7A00] hover:underline">
            &larr; All Sectors
          </Link>
          <p className="type-kicker mt-6 text-[#8B96A7]">{sector.category}</p>
          <h1 className="type-display mt-3 max-w-[16ch] text-white">{sector.title}</h1>
          <p className="type-lead mt-5 max-w-[48ch] text-[#CBD2DE]">{sector.headline}</p>
          <p className="mt-4 max-w-[56ch] text-sm leading-relaxed text-[#8B96A7]">{sector.intro}</p>
        </div>
      </section>

      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="type-kicker text-[#FF7A00]">Operating Reality</p>
            <h2 className="type-h3 mt-3 text-[#0B132B]">
              Why sector context shapes the contract
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#465066]">
              {sector.operatingReality}
            </p>
            <div className="mt-8">
              <Link href="/contact" className="btn-tafm-primary">
                Request a Sector Proposal
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="type-kicker text-[#465066]">Priority Engineering &amp; FM Scopes</p>
            <ul className="mt-5 space-y-3">
              {sector.priorities.map((p) => (
                <li
                  key={p}
                  className="flex items-start gap-3 rounded-[4px] border border-[#0B132B]/12 bg-white p-4 text-sm text-[#0B132B]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
