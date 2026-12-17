'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { TafmLogo } from '@/components/brand/TafmLogo';
import { ExploreNavigation } from '@/components/layout/ExploreNavigation';

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setExploreOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-out ${
          scrolled
            ? 'border-b border-white/10 bg-[#0B132B]/88 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
        style={{ height: 'var(--header-h)' }}
      >
        <div className="tafm-container flex h-full items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="TAFM: Total Assured Facilities Management home"
            className="touch-target inline-flex items-center"
          >
            <TafmLogo variant="dark" />
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setExploreOpen((v) => !v)}
              aria-expanded={exploreOpen}
              aria-controls="tafm-mega-menu"
              aria-label="Open full-screen navigation menu"
              className="explore-btn touch-target inline-flex h-10 items-center gap-2.5 rounded-[2px] border border-white/20 bg-white/5 px-4 text-xs uppercase tracking-[0.14em] text-white transition-colors hover:border-[#FF7A00] hover:bg-white/10"
            >
              <span>Explore</span>
              <span className="flex w-3.5 flex-col gap-[3.5px]" aria-hidden="true">
                <span className="burger-bar-1 block h-px origin-left bg-[#FF7A00]" />
                <span className="burger-bar-2 block h-px origin-left bg-white" />
                <span className="burger-bar-3 block h-px origin-left bg-white" />
              </span>
            </button>

            <Link
              href="/login"
              className="touch-target hidden h-10 items-center gap-2 rounded-[2px] border border-white/20 bg-white/5 px-4 text-xs uppercase tracking-[0.14em] text-[#CBD2DE] transition-colors hover:border-[#FF7A00] hover:text-white sm:inline-flex"
            >
              Portal Sign In
            </Link>

            <Link
              href="/contact"
              className="touch-target inline-flex h-10 items-center gap-2 rounded-[2px] border border-[#FF7A00]/70 bg-[#FF7A00]/10 px-4 text-[13px] tracking-[0.04em] text-white transition-all duration-200 hover:bg-[#FF7A00] hover:text-[#0B132B]"
            >
              Contact Us
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <ExploreNavigation open={exploreOpen} onClose={() => setExploreOpen(false)} />
    </>
  );
}
