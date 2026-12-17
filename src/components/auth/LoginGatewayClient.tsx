'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { LoginAuthModal, LoginRole } from '@/components/auth/LoginAuthModal';
import { TafmLogo } from '@/components/brand/TafmLogo';

interface LoginGatewayClientProps {
  errorCode: string | null;
  redirectParam: string | null;
}

const CARDS: {
  role: LoginRole;
  label: string;
  eyebrow: string;
  description: string;
  cta: string;
  imageSrc: string;
  imageAlt: string;
  objectPosition: string;
  accentText: string;
  accentBorder: string;
}[] = [
  {
    role: 'CLIENT',
    label: 'Client',
    eyebrow: 'CLIENT ACCESS',
    description: 'Access your sites, requests, compliance and performance data.',
    cta: 'Continue as Client',
    imageSrc: '/images/tafm-fleet-van-hd.webp',
    imageAlt: 'TAFM managed commercial estate and service fleet',
    objectPosition: 'center center',
    accentText: 'text-[#FF7A00]',
    accentBorder: 'border-[#FF7A00]/45 group-hover:border-[#FF7A00]',
  },
  {
    role: 'SUPPLIER',
    label: 'Supplier',
    eyebrow: 'SUPPLIER PORTAL',
    description: 'Manage work orders, opportunities and supplier activity.',
    cta: 'Continue as Supplier',
    imageSrc: '/images/tafm-commercial-switchgear-compliance.jpg',
    imageAlt: 'TAFM accredited supplier compliance and electrical inspection',
    objectPosition: 'center 30%',
    accentText: 'text-[#CBD2DE]',
    accentBorder: 'border-white/30 group-hover:border-[#FF7A00]',
  },
  {
    role: 'ENGINEER',
    label: 'Engineer',
    eyebrow: 'ENGINEER ACCESS',
    description: 'Access assigned jobs, site information and field workflows.',
    cta: 'Continue as Engineer',
    imageSrc: '/images/tafm-rooftop-condenser-plant-deck.jpg',
    imageAlt: 'TAFM engineers inspecting a rooftop plant deck',
    objectPosition: 'center 40%',
    accentText: 'text-[#FF7A00]',
    accentBorder: 'border-[#FF7A00]/45 group-hover:border-[#FF7A00]',
  },
];

export function LoginGatewayClient({ errorCode, redirectParam }: LoginGatewayClientProps) {
  const [activeRole, setActiveRole] = useState<LoginRole | null>(
    errorCode === 'forbidden_contractor'
      ? 'SUPPLIER'
      : errorCode === 'forbidden_engineer'
      ? 'ENGINEER'
      : errorCode
      ? 'CLIENT'
      : null
  );
  const [hoveredRole, setHoveredRole] = useState<LoginRole | null>(null);

  return (
    <div className="relative min-h-screen bg-[#070D1F]">
      {/* Minimal header — fully transparent, images bleed behind it */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-[68px] items-center justify-between px-6 sm:px-10">
        <Link href="/" aria-label="TAFM home" className="inline-flex items-center">
          <TafmLogo variant="dark" />
        </Link>
        <Link
          href="/"
          className="rounded-[2px] border border-white/15 bg-[#070D1F]/40 px-3.5 py-1.5 text-xs tracking-[0.06em] text-[#CBD2DE] backdrop-blur-sm transition-colors hover:border-[#FF7A00] hover:text-white"
        >
          ← Back to Website
        </Link>
      </header>

      {/* Three-panel gateway — full viewport, images bleed under transparent header */}
      <main className="flex min-h-screen flex-col lg:flex-row">
        {CARDS.map((card) => {
          const isHovered = hoveredRole === card.role;

          return (
            <button
              key={card.role}
              type="button"
              onClick={() => setActiveRole(card.role)}
              onMouseEnter={() => setHoveredRole(card.role)}
              onMouseLeave={() => setHoveredRole(null)}
              aria-label={`Sign in as ${card.label}`}
              className="group relative flex flex-1 flex-col justify-end overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF7A00]"
              style={{ minHeight: '33.333vh' }}
            >
              {/* Full-bleed photography */}
              <Image
                src={card.imageSrc}
                alt={card.imageAlt}
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 33vw"
                className={`object-cover transition-transform duration-700 ease-out ${
                  isHovered ? 'scale-105' : 'scale-100'
                }`}
                style={{ objectPosition: card.objectPosition }}
              />

              {/* Always-on base scrim — ensures text legibility at all times */}
              <div
                className="absolute inset-0 transition-opacity duration-500"
                style={{
                  background: isHovered
                    ? 'linear-gradient(to top, rgba(7,13,31,0.94) 0%, rgba(7,13,31,0.62) 52%, rgba(7,13,31,0.28) 100%)'
                    : 'linear-gradient(to top, rgba(7,13,31,0.90) 0%, rgba(7,13,31,0.52) 52%, rgba(7,13,31,0.22) 100%)',
                }}
              />

              {/* Vertical separator on desktop */}
              <div className="absolute inset-y-0 right-0 hidden w-px bg-white/10 lg:block" />

              {/* Card content */}
              <div className="relative px-8 pb-12 pt-20 sm:px-10 sm:pb-16 lg:px-8 xl:px-12">
                {/* Eyebrow */}
                <span
                  className={`mb-4 block text-[10px] uppercase tracking-[0.22em] transition-colors duration-300 ${card.accentText}`}
                >
                  {card.eyebrow}
                </span>

                {/* Role label */}
                <h2
                  className={`mb-3 text-4xl font-extralight leading-none tracking-tight text-white transition-transform duration-500 sm:text-5xl ${
                    isHovered ? '-translate-y-0.5' : ''
                  }`}
                >
                  {card.label}
                </h2>

                {/* Description */}
                <p className="mb-6 max-w-xs text-sm leading-relaxed text-[#CBD2DE]/85">
                  {card.description}
                </p>

                {/* CTA */}
                <div
                  className={`inline-flex items-center gap-2 border-b pb-0.5 text-sm transition-all duration-300 ${card.accentText} ${card.accentBorder}`}
                >
                  <span>{card.cta}</span>
                  <ArrowRight
                    className={`h-4 w-4 transition-transform duration-300 ${
                      isHovered ? 'translate-x-1' : ''
                    }`}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </main>

      {/* Footer notice */}
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[#070D1F]/70 px-6 py-2.5 text-center backdrop-blur-sm">
        <p className="text-[11px] tracking-[0.04em] text-[#8B96A7]">
          Protected Enterprise Environment · All access is audited · TAFM Unified Operations Platform
        </p>
      </footer>

      {/* Auth modal overlay */}
      <LoginAuthModal
        role={activeRole}
        onClose={() => setActiveRole(null)}
        errorCode={errorCode}
        redirectParam={redirectParam ?? undefined}
      />
    </div>
  );
}
