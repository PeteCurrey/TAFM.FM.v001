import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SECTORS } from '@/data/tafm-data';
import { ScrollBatchScope } from '@/components/motion/RevealPrimitives';

export function SectorsOverview() {
  const primary = SECTORS.filter((s) => s.isPrimary);
  const secondary = SECTORS.filter((s) => !s.isPrimary);

  return (
    <section className="bg-[#0B132B] py-20 text-[#F4F5F7] sm:py-28">
      <ScrollBatchScope className="tafm-container">
        <div data-reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
              <p className="type-kicker text-[#8B96A7]">Sectors</p>
            </div>
            <h2 className="type-h2 mt-4 text-[#F4F5F7]">
              The trades are the same. The consequences are not.
            </h2>
            <p className="mt-4 max-w-[54ch] text-sm leading-relaxed text-[#CBD2DE]">
              A two-hour plant outage is a minor inconvenience in a storage unit and a critical
              disruption in a manufacturing line or clinical estate. Sector experience tells them
              apart before the contract is written.
            </p>
          </div>
          <Link href="/sectors" className="btn-tafm-outline-dark shrink-0">
            All Sectors
            <ArrowRight className="h-4 w-4 text-[#FF7A00]" />
          </Link>
        </div>

        {/* 4 Primary Sector Pillars */}
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {primary.map((sector) => (
            <Link
              key={sector.id}
              href={`/sectors#${sector.id}`}
              data-reveal
              className="tafm-card-hover group relative flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-7 hover:bg-[#243052]"
            >
              <div>
                <span className="type-kicker text-[#FF7A00]">{sector.category}</span>
                <h3 className="type-h3 mt-2 text-white">{sector.title}</h3>
                <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-[#CBD2DE]">
                  {sector.description}
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#8B96A7] transition-colors group-hover:text-white">
                Explore sector scope
                <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7A00]" />
              </span>
            </Link>
          ))}
        </div>

        {/* Secondary Specialist Sectors */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {secondary.map((sector) => (
            <Link
              key={sector.id}
              href={`/sectors#${sector.id}`}
              data-reveal
              className="tafm-card-hover group flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#070D1F] p-5 hover:bg-[#1C2541]/70"
            >
              <div>
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#8B96A7]">
                  {sector.category}
                </span>
                <h4 className="mt-1.5 text-base text-white transition-colors group-hover:text-[#FF7A00]">
                  {sector.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">
                  {sector.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </ScrollBatchScope>
    </section>
  );
}
