import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface PageHeroProps {
  variant: 'full' | 'half';
  kicker: string;
  title: string;
  lead: string;
  imageSrc: string;
  imageAlt: string;
  objectPosition?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  breadcrumbs?: Array<{ label: string; href?: string }>;
}

export function PageHero({
  variant,
  kicker,
  title,
  lead,
  imageSrc,
  imageAlt,
  objectPosition = 'center center',
  primaryCta,
  secondaryCta,
  breadcrumbs,
}: PageHeroProps) {
  const heightClass =
    variant === 'full'
      ? 'min-h-[100svh] justify-end pb-14 sm:pb-20 pt-[calc(var(--header-h)+2.5rem)]'
      : 'min-h-[52svh] justify-end pb-12 sm:pb-16 pt-[calc(var(--header-h)+2.5rem)]';

  return (
    <section
      className={`relative isolate flex w-full flex-col overflow-hidden border-b border-white/10 bg-[#070D1F] ${heightClass}`}
    >
      {/* Full-bleed background photography */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition }}
        />
      </div>

      {/* Directional architectural scrim for crisp text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,13,31,0.58) 0%, rgba(7,13,31,0.48) 38%, rgba(7,13,31,0.88) 78%, rgba(7,13,31,0.97) 100%)',
        }}
      />

      <div className="tafm-container relative w-full">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#CBD2DE]">
            {breadcrumbs.map((bc, idx) => (
              <React.Fragment key={bc.label}>
                {idx > 0 && <span aria-hidden="true" className="text-[#8B96A7]">/</span>}
                {bc.href ? (
                  <Link href={bc.href} className="hover:text-[#FF7A00]">
                    {bc.label}
                  </Link>
                ) : (
                  <span className="text-white">{bc.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
          <p className="type-kicker text-[#FF7A00]">{kicker}</p>
        </div>

        <h1
          className={`${
            variant === 'full' ? 'type-display max-w-[16ch]' : 'type-h2 max-w-[20ch]'
          } mt-4 text-white`}
          style={{ textShadow: 'var(--av-tshadow)' }}
        >
          {title}
        </h1>

        <p className="type-lead mt-4 max-w-[54ch] text-[#CBD2DE]">{lead}</p>

        {(primaryCta || secondaryCta) && (
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {primaryCta && (
              <Link href={primaryCta.href} className="btn-tafm-primary">
                {primaryCta.label}
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
            )}
            {secondaryCta && (
              <Link href={secondaryCta.href} className="btn-tafm-outline-dark">
                {secondaryCta.label}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
