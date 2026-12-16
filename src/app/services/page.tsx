import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { SERVICE_PILLARS, VERIFIED_ACCREDITATIONS } from '@/data/tafm-data';
import { SERVICE_DETAILS } from '@/data/tafm-services-data';

export const metadata: Metadata = {
  title: 'Facilities Management Services UK',
  description:
    'Integrated facilities management, technical hard FM, soft FM, specialist access, and outsourced operations delivered nationwide by TAFM.',
  alternates: { canonical: '/services' },
};

export default function ServicesPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      {/* Page Hero */}
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
            <p className="type-kicker text-[#8B96A7]">Our Services</p>
          </div>
          <h1 className="type-display mt-5 max-w-[16ch] text-[#F4F5F7]">
            Everything a building needs, under one contract.
          </h1>
          <p className="type-lead mt-6 max-w-[54ch] text-[#CBD2DE]">
            Hard and soft building services coordinated by TAFM, so planned maintenance, statutory
            testing, and reactive response never compete for the same access window.
          </p>
        </div>
      </section>

      {/* 5 Core Pillars */}
      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-28">
        <div className="tafm-container space-y-16">
          {SERVICE_PILLARS.map((pillar, idx) => (
            <article
              key={pillar.slug}
              id={pillar.slug}
              className="grid scroll-mt-28 items-center gap-8 border-b border-[#0B132B]/12 pb-16 last:border-b-0 last:pb-0 lg:grid-cols-12"
            >
              <div
                className={`relative aspect-[16/10] overflow-hidden rounded-[4px] lg:col-span-6 ${
                  idx % 2 === 1 ? 'lg:order-2' : ''
                }`}
              >
                <Image
                  src={pillar.image}
                  alt={pillar.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <span className="type-kicker text-[#FF7A00]">{pillar.category}</span>
                <h2 className="type-h2 mt-3 text-[#0B132B]">{pillar.title}</h2>
                <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#465066]">
                  {pillar.description}
                </p>

                <ul className="mt-6 space-y-3">
                  {pillar.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-[#0B132B]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <Link href="/contact" className="btn-tafm-primary">
                    Discuss {pillar.shortTitle}
                    <ArrowRight className="btn-arrow h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Trade Standards */}
      <section className="border-b border-white/10 bg-[#0B132B] py-20 sm:py-24">
        <div className="tafm-container">
          <p className="type-kicker text-[#8B96A7]">All Specialist Disciplines</p>
          <h2 className="type-h2 mt-3 text-white">
            Explore individual TAFM service scopes
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.values(SERVICE_DETAILS).map((srv) => (
              <Link
                key={srv.slug}
                href={`/services/${srv.slug}`}
                className="tafm-card-hover group flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-6"
              >
                <div>
                  <span className="type-kicker text-[#FF7A00]">{srv.category}</span>
                  <h3 className="mt-2 flex items-center justify-between text-lg text-white">
                    <span>{srv.title}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8B96A7] group-hover:text-[#FF7A00]" />
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">
                    {srv.headline}
                  </p>
                </div>
              </Link>
            ))}
            <Link
              href="/services/drone-services"
              className="tafm-card-hover group flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-6"
            >
              <div>
                <span className="type-kicker text-[#FF7A00]">Specialist Access</span>
                <h3 className="mt-2 flex items-center justify-between text-lg text-white">
                  <span>Drone Inspection Services</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8B96A7] group-hover:text-[#FF7A00]" />
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">
                  Aerial roof, facade, thermal, and Solar PV surveys across the UK.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#070D1F] py-20 sm:py-24">
        <div className="tafm-container">
          <p className="type-kicker text-[#8B96A7]">Compliance Standards</p>
          <h2 className="type-h2 mt-3 text-white">
            Accredited engineering across every discipline
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFIED_ACCREDITATIONS.map((acc) => (
              <div
                key={acc.id}
                className="rounded-[4px] border border-white/10 bg-[#1C2541] p-5"
              >
                <span className="type-kicker text-[#FF7A00]">{acc.category}</span>
                <h3 className="mt-2 text-base text-white">{acc.claim}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">
                  {acc.approvedWording}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
