'use client';

import React, { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

export function SelfDrawingRule({
  className = '',
  accent = false,
}: {
  className?: string;
  accent?: boolean;
}) {
  const lineRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!lineRef.current) return;
        gsap.fromTo(
          lineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'power3.inOut',
            scrollTrigger: {
              trigger: lineRef.current,
              start: 'top 90%',
              end: 'top 65%',
              scrub: 0.6,
            },
          }
        );
      });
    },
    { scope: lineRef }
  );

  return (
    <div
      ref={lineRef}
      aria-hidden="true"
      className={`h-px w-full origin-left ${
        accent ? 'bg-[#FF7A00]/70' : 'bg-white/15'
      } ${className}`}
    />
  );
}

export function ScrollBatchScope({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const els = scopeRef.current?.querySelectorAll('[data-reveal]');
        if (!els?.length) return;
        gsap.set(els, { y: 24, opacity: 0 });
        ScrollTrigger.batch(els, {
          start: 'top 86%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.08,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            }),
        });
      });
    },
    { scope: scopeRef }
  );

  return (
    <div ref={scopeRef} className={className}>
      {children}
    </div>
  );
}
