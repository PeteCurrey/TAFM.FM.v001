'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { UK_REGIONAL_NODES } from '@/data/tafm-data';
import { UkDottedMap } from '@/components/home/UkDottedMap';
import { SelfDrawingRule } from '@/components/motion/RevealPrimitives';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

export function NationalCoverageSplit() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string>('midlands');
  const activeNode =
    UK_REGIONAL_NODES.find((n) => n.id === activeId) ?? UK_REGIONAL_NODES[0];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const img = sectionRef.current?.querySelector('[data-parallax-img]');
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.08 },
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
      className="grid grid-cols-1 bg-[#0B132B] lg:grid-cols-12"
    >
      {/* Left 5 cols: National Coverage + Interactive Dotted UK Map */}
      <div className="flex flex-col justify-between bg-[#0B132B] px-6 py-14 text-[#F4F5F7] sm:px-10 lg:col-span-5 lg:px-12 lg:py-16">
        <div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
            <p className="type-kicker text-[#8B96A7]">Our National Coverage</p>
          </div>
          <h2 className="type-h2 mt-4 text-[#F4F5F7]">
            Trusted nationwide.
            <br />
            Built for what&apos;s next.
          </h2>
          <p className="mt-4 max-w-[44ch] text-sm leading-relaxed text-[#CBD2DE]">
            From single commercial sites to multi-region portfolios, TAFM delivers consistent
            engineering standards across the UK through regional operations.
          </p>
        </div>

        {/* Interactive UK & Ireland Regional Operations Map */}
        <div className="mt-8 grid items-center gap-6 sm:grid-cols-[200px_1fr]">
          <div className="relative mx-auto w-[200px]">
            <UkDottedMap
              nodes={UK_REGIONAL_NODES}
              activeId={activeId}
              onSelect={setActiveId}
            />
          </div>

          <div className="rounded-[4px] border border-white/10 bg-[#1C2541]/70 p-4">
            <p className="type-kicker text-[#FF7A00]">Regional Operations</p>
            <p className="mt-1.5 text-base text-white">{activeNode.region}</p>
            <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">
              {activeNode.focus}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {UK_REGIONAL_NODES.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setActiveId(n.id)}
                  className={`rounded-[2px] px-2 py-1 text-[11px] transition-colors ${
                    n.id === activeId
                      ? 'bg-[#FF7A00] text-[#0B132B]'
                      : 'bg-white/5 text-[#8B96A7] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {n.region.split(' & ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <Link href="/sectors" className="btn-tafm-outline-dark">
            Explore Our Sectors
            <ArrowRight className="h-4 w-4 text-[#FF7A00]" />
          </Link>
        </div>
      </div>

      {/* Centre 4 cols: Architectural Atrium Photograph */}
      <div className="relative min-h-[320px] overflow-hidden lg:col-span-4 lg:min-h-full">
        <Image
          data-parallax-img
          src="/images/tafm-atrium-corridor.jpg"
          alt="Modern corporate glass atrium maintained by TAFM"
          fill
          sizes="(max-width: 1024px) 100vw, 33vw"
          className="object-cover"
        />
      </div>

      {/* Right 3 cols: One Partner. Complete Confidence. */}
      <div className="flex flex-col justify-center bg-[#F5F4F0] px-6 py-14 text-[#0B132B] sm:px-10 lg:col-span-3 lg:px-10 lg:py-16">
        <SelfDrawingRule accent className="max-w-12" />
        <h2 className="type-h3 mt-5 text-[#0B132B]">
          One partner.
          <br />
          Complete confidence.
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-[#465066]">
          TAFM takes operational responsibility for your building systems, statutory testing, and
          workplace standards so your team can focus on core business.
        </p>
        <div className="mt-7">
          <Link href="/approach" className="tafm-text-link text-sm text-[#0B132B]">
            Learn More
            <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
