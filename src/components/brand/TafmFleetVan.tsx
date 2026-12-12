import React from 'react';
import Image from 'next/image';
import { TafmLogo } from '@/components/brand/TafmLogo';

interface TafmFleetVanProps {
  sizes?: string;
  className?: string;
}

export function TafmFleetVan({
  sizes = '(max-width: 1024px) 100vw, 50vw',
  className = '',
}: TafmFleetVanProps) {
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      <Image
        src="/images/tafm-fleet-van-hd.webp"
        alt="TAFM matte-charcoal Mercedes-Benz Sprinter engineering service van with subtle orange livery"
        fill
        quality={95}
        sizes={sizes}
        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
      {/* Subtle TAFM side-panel livery matching the brand board */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[38%] top-[38%] w-[22%] opacity-90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
      >
        <TafmLogo variant="dark" showSubtitle className="w-full origin-top-left scale-[0.72] sm:scale-[0.85]" />
      </div>
    </div>
  );
}
