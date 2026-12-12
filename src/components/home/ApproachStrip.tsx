'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, TrendingUp, Handshake, ShieldCheck } from 'lucide-react';
import { APPROACH_PILLARS } from '@/data/tafm-data';
import { SelfDrawingRule } from '@/components/motion/RevealPrimitives';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

const PILLAR_ICONS = [TrendingUp, Handshake, ShieldCheck];

export function ApproachStrip() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const els = sectionRef.current?.querySelectorAll('[data-approach-item]');
        if (!els?.length) return;
        gsap.set(els, { y: 20, opacity: 0 });
        ScrollTrigger.batch(els, {
          start: 'top 86%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.1,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            }),
        });
        const img = sectionRef.current?.querySelector('[data-approach-img]');
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.07 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="grid grid-cols-1 border-y border-[#0B132B]/10 bg-[#F5F4F0] text-[#0B132B] lg:grid-cols-12"
    >
      {/* Left 4 cols: Headline */}
      <div className="flex flex-col justify-center px-6 py-14 sm:px-10 lg:col-span-4 lg:px-12 lg:py-20">
        <div className="flex items-center gap-3">
          <SelfDrawingRule accent className="max-w-8" />
          <p className="type-kicker text-[#465066]">TAFM Approach</p>
        </div>
        <h2 className="type-h2 mt-4 text-[#0B132B]">
          A smarter approach to facilities management.
        </h2>
        <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-[#465066]">
          With a focus on quality, compliance, and accountability, TAFM delivers measurable value
          across every contract.
        </p>
        <div className="mt-7">
          <Link href="/about" className="btn-tafm-outline-light">
            About TAFM
            <ArrowRight className="h-4 w-4 text-[#FF7A00]" />
          </Link>
        </div>
      </div>

      {/* Middle 5 cols: 3 Pillars */}
      <div className="grid grid-cols-1 divide-y divide-[#0B132B]/10 border-t border-[#0B132B]/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-5 lg:border-l lg:border-t-0">
        {APPROACH_PILLARS.map((pillar, idx) => {
          const Icon = PILLAR_ICONS[idx] ?? ShieldCheck;
          return (
            <div
              key={pillar.number}
              data-approach-item
              className="group relative flex flex-col justify-center px-6 py-10 transition-colors duration-300 hover:bg-white/70 sm:px-7 lg:py-16"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-[#FF7A00] transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#0B132B]/15 bg-white transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#FF7A00]">
                <Icon className="h-5 w-5 text-[#FF7A00] transition-transform duration-300 group-hover:scale-110" strokeWidth={1.5} />
              </div>
              <h3 className="mt-5 text-lg text-[#0B132B]">{pillar.title}</h3>
              <p className="mt-2 text-sm text-[#0B132B]">{pillar.summary}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#465066]">
                {pillar.detail}
              </p>
            </div>
          );
        })}
      </div>

      {/* Right 3 cols: Orange Architectural Detail */}
      <div className="relative min-h-[260px] overflow-hidden lg:col-span-3 lg:min-h-full">
        <Image
          data-approach-img
          src="/images/tafm-facade-detail.jpg"
          alt="TAFM signature orange and charcoal architectural cladding detail"
          fill
          sizes="(max-width: 1024px) 100vw, 25vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}
