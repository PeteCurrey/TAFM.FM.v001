'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Cog,
  Sparkles,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { SERVICE_PILLARS } from '@/data/tafm-data';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

const ICONS = [Building2, Cog, Sparkles, ShieldCheck, Users];

export function ServicePillarsBar() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const cards = sectionRef.current?.querySelectorAll('[data-pillar-card]');
        if (!cards?.length) return;
        gsap.set(cards, { y: 24, opacity: 0 });
        ScrollTrigger.batch(cards, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.08,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            }),
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Core facilities management services"
      className="border-b border-[#0B132B]/12 bg-[#F5F4F0] text-[#0B132B]"
    >
      <div className="tafm-container py-12 sm:py-16">
        <div className="grid grid-cols-1 divide-y divide-[#0B132B]/12 sm:grid-cols-2 sm:divide-y-0 sm:gap-y-8 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
          {SERVICE_PILLARS.map((pillar, idx) => {
            const Icon = ICONS[idx] ?? Building2;
            return (
              <article
                key={pillar.slug}
                data-pillar-card
                className="group relative flex flex-col justify-between py-6 first:pt-0 last:pb-0 sm:px-5 sm:py-0 lg:first:pl-0 lg:last:pr-0"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -top-6 hidden h-px origin-left scale-x-0 bg-[#FF7A00] transition-transform duration-500 ease-out group-hover:scale-x-100 lg:block"
                />
                <div>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#0B132B]/15 bg-white text-[#0B132B] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#FF7A00]">
                    <Icon className="h-5 w-5 text-[#FF7A00] transition-transform duration-300 group-hover:scale-110" strokeWidth={1.5} />
                  </div>
                  <h2 className="mt-5 text-lg leading-snug tracking-tight text-[#0B132B]">
                    {pillar.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#465066]">
                    {pillar.summary}
                  </p>
                </div>

                <div className="mt-5">
                  <Link
                    href={`/services#${pillar.slug}`}
                    className="tafm-text-link text-sm text-[#0B132B]"
                  >
                    Learn More
                    <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00] transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
