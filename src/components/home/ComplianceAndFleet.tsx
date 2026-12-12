import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { VERIFIED_ACCREDITATIONS } from '@/data/tafm-data';
import { ScrollBatchScope } from '@/components/motion/RevealPrimitives';
import { TafmFleetVan } from '@/components/brand/TafmFleetVan';

export function ComplianceAndFleet() {
  return (
    <section className="border-y border-white/10 bg-[#070D1F] py-20 text-[#F4F5F7] sm:py-28">
      <ScrollBatchScope className="tafm-container">
        {/* Two-column visual showcase: Fleet Van + Rooftop Plant */}
        <div className="grid gap-8 lg:grid-cols-2">
          <article
            data-reveal
            className="tafm-card-hover group overflow-hidden rounded-[4px] border border-white/10 bg-[#1C2541]"
          >
            <div className="relative aspect-[16/9] overflow-hidden">
              <TafmFleetVan sizes="(max-width: 1024px) 100vw, 50vw" />
            </div>
            <div className="p-6 sm:p-8">
              <p className="type-kicker text-[#FF7A00]">Mobile Engineering</p>
              <h3 className="type-h3 mt-2 text-white">
                Coordinated regional dispatch
              </h3>
              <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-[#CBD2DE]">
                Mobile engineering teams operate across UK regions with priority-banded response
                times agreed per site and full asset history via the TAFM CAFM Portal.
              </p>
            </div>
          </article>

          <article
            data-reveal
            className="tafm-card-hover group overflow-hidden rounded-[4px] border border-white/10 bg-[#1C2541]"
          >
            <div className="relative aspect-[16/9] overflow-hidden">
              <Image
                src="/images/tafm-plant-engineering.jpg"
                alt="Commercial rooftop HVAC chillers and mechanical plant maintained by TAFM"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 sm:p-8">
              <p className="type-kicker text-[#FF7A00]">Technical Infrastructure</p>
              <h3 className="type-h3 mt-2 text-white">
                The engineering behind the contract
              </h3>
              <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-[#CBD2DE]">
                Every maintenance schedule is built from a physical asset condition audit and mapped
                to SFG20 task definitions, with certificates and evidence archived against the asset.
              </p>
            </div>
          </article>
        </div>

        {/* Verified Trade & Compliance Standards */}
        <div className="mt-16 border-t border-white/10 pt-14">
          <div data-reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="type-kicker text-[#8B96A7]">Operational Compliance</p>
              <h2 className="type-h2 mt-3 text-[#F4F5F7]">
                Contractor compliance &amp; trade standards
              </h2>
            </div>
            <Link href="/services" className="tafm-text-link text-sm text-[#CBD2DE]">
              View full technical scope
              <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
            </Link>
          </div>

          <ul className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFIED_ACCREDITATIONS.map((acc) => (
              <li
                key={acc.id}
                data-reveal
                className="tafm-card-hover flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#0B132B] p-5 hover:bg-[#111C3B]"
              >
                <div>
                  <span className="type-kicker text-[#8B96A7]">{acc.category}</span>
                  <h3 className="mt-2 text-base text-white">{acc.claim}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">
                    {acc.approvedWording}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#FF7A00]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified Standard
                </span>
              </li>
            ))}
          </ul>
        </div>
      </ScrollBatchScope>
    </section>
  );
}
