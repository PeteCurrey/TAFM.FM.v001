'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowDown, ShieldCheck } from 'lucide-react';
import { gsap, ScrollTrigger, SplitText, useGSAP } from '@/lib/gsap';

const HERO_PILLARS = [
  { label: 'Nationwide Coverage', value: 'Across the UK' },
  { label: 'Integrated Delivery', value: 'One Accountable Partner' },
  { label: 'Compliance Led', value: 'SFG20 & Statutory Records' },
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Parallax scrub on hero building
        if (mediaRef.current && sectionRef.current) {
          gsap.to(mediaRef.current, {
            yPercent: 14,
            scale: 1.06,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        // Masked line reveal on H1
        if (headingRef.current) {
          const split = new SplitText(headingRef.current, {
            type: 'lines',
            aria: 'auto',
          });
          gsap.set(split.lines, { overflow: 'hidden', paddingBottom: '0.08em' });
          gsap.from(split.lines, {
            yPercent: 105,
            opacity: 0,
            duration: 1.1,
            stagger: 0.12,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          });
          return () => split.revert();
        }
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (contentRef.current) {
          const items = contentRef.current.querySelectorAll('[data-hero-stagger]');
          gsap.from(items, {
            y: 22,
            opacity: 0,
            duration: 0.9,
            stagger: 0.09,
            delay: 0.2,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          });
        }
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0B132B] pt-[var(--header-h)]"
    >
      {/* Background Architectural Image */}
      <div
        ref={mediaRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 will-change-transform"
      >
        <div className="tafm-ambient-drift relative h-full w-full">
          <Image
            src="/images/tafm-hero-building-hd.webp"
            alt="TAFM modern dark-glass commercial headquarters with orange architectural accent at dusk"
            fill
            priority
            quality={95}
            sizes="100vw"
            className="object-cover object-[65%_center]"
          />
        </div>
      </div>

      {/* Multi-layer Legibility Scrim */}
      <div aria-hidden="true" className="hero-base-scrim pointer-events-none absolute inset-0 -z-10" />
      <div aria-hidden="true" className="hero-column-scrim pointer-events-none absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-44 bg-gradient-to-t from-[#070D1F]/90 to-transparent"
      />

      {/* Main Hero Copy */}
      <div
        ref={contentRef}
        className="tafm-container relative flex flex-1 flex-col justify-center py-14 sm:py-20"
      >
        <div className="max-w-5xl">
          <div data-hero-stagger className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-8 bg-[#FF7A00]" />
            <p className="type-kicker text-[#CBD2DE]">
              National Facilities Management
            </p>
          </div>

          <h1
            ref={headingRef}
            className="hero-text-shadow mt-5 font-extralight text-[clamp(1.9rem,1rem+3.8vw,5.25rem)] leading-[1.03] tracking-[-0.028em] text-[#F4F5F7]"
          >
            <span className="block whitespace-nowrap">Facilities managed.</span>
            <span className="block whitespace-nowrap">Standards delivered.</span>
          </h1>

          <p
            data-hero-stagger
            className="type-lead hero-text-shadow mt-6 max-w-[46ch] text-[#CBD2DE]"
          >
            A trusted partner for integrated facilities management, mechanical and electrical
            engineering, and statutory compliance across the UK.
          </p>

          <div
            data-hero-stagger
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link href="/services" className="btn-tafm-primary">
              Discover Our Services
              <ArrowRight className="btn-arrow h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn-tafm-outline-dark">
              <ShieldCheck className="h-4 w-4 text-[#FF7A00]" />
              Request a Proposal
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom 3-Up Capability Strip */}
      <div className="relative border-t border-white/10 bg-[#070D1F]/70 backdrop-blur-md">
        <div className="tafm-container flex flex-col items-start justify-between gap-4 py-5 sm:flex-row sm:items-center">
          <dl className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3 lg:max-w-3xl">
            {HERO_PILLARS.map((item) => (
              <div key={item.label} className="border-l border-[#FF7A00]/60 pl-4">
                <dt className="text-[11px] uppercase tracking-[0.16em] text-[#8B96A7]">
                  {item.label}
                </dt>
                <dd className="mt-1 text-sm text-[#F4F5F7]">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="hidden items-center gap-2.5 text-[11px] uppercase tracking-[0.2em] text-[#8B96A7] lg:flex">
            <span>Scroll</span>
            <ArrowDown className="h-3.5 w-3.5 text-[#FF7A00]" />
          </div>
        </div>
      </div>
    </section>
  );
}
