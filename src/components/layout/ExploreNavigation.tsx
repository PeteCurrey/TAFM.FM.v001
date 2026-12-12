'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { MEGA_MENU_CATEGORIES } from '@/data/tafm-navigation';
import { TafmLogo } from '@/components/brand/TafmLogo';

interface ExploreNavigationProps {
  open: boolean;
  onClose: () => void;
}

export function ExploreNavigation({ open, onClose }: ExploreNavigationProps) {
  const [activeId, setActiveId] = useState<string>(MEGA_MENU_CATEGORIES[0].id);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      setActiveId(MEGA_MENU_CATEGORIES[0].id);
      setMobileExpandedId(null);
      const t = setTimeout(() => closeBtnRef.current?.focus(), 120);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <div
      id="tafm-mega-menu"
      role="dialog"
      aria-modal="true"
      aria-label="TAFM Full-Screen Navigation"
      aria-hidden={!open}
      className={`fixed inset-0 z-50 bg-[#070D1F]/95 backdrop-blur-2xl transition-all duration-300 ${
        open
          ? 'visible pointer-events-auto opacity-100'
          : 'invisible pointer-events-none opacity-0'
      }`}
      style={{ height: '100dvh' }}
    >
      {/* Subtle ambient glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 left-1/4 h-[480px] w-[520px] rounded-full bg-[#1C2541]/55 blur-[130px]" />
        <div className="absolute bottom-0 right-10 h-[360px] w-[420px] rounded-full bg-[#FF7A00]/10 blur-[140px]" />
      </div>

      {/* Top Bar inside Mega Menu */}
      <div className="flex h-[var(--header-h)] items-center justify-between border-b border-white/10 bg-[#070D1F]/90 px-5 sm:px-8 lg:px-10">
        <Link href="/" onClick={onClose} tabIndex={open ? 0 : -1}>
          <TafmLogo variant="dark" />
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/log-a-job"
            onClick={onClose}
            tabIndex={open ? 0 : -1}
            className="hidden rounded-[2px] border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#CBD2DE] transition-colors hover:border-[#FF7A00] hover:text-white sm:inline-flex"
          >
            Log a Job
          </Link>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            tabIndex={open ? 0 : -1}
            aria-label="Close navigation"
            className="group flex items-center gap-2.5 rounded-[2px] border border-white/20 bg-white/5 px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-white transition-colors hover:border-[#FF7A00] hover:bg-white/10"
          >
            <span className="hidden sm:inline">Close</span>
            <X className="h-4 w-4 text-[#FF7A00]" />
          </button>
        </div>
      </div>

      {/* Mobile Accordion (< lg) */}
      <div className="absolute inset-0 overflow-y-auto pt-[var(--header-h)] lg:hidden">
        <div className="space-y-2 px-5 pb-24 pt-6">
          <div className="divide-y divide-white/10 border-y border-white/10">
            {MEGA_MENU_CATEGORIES.map((cat) => {
              const expanded = mobileExpandedId === cat.id;
              return (
                <div key={cat.id} className="py-1">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setMobileExpandedId(expanded ? null : cat.id)}
                    tabIndex={open ? 0 : -1}
                    className="touch-target flex w-full items-center justify-between py-3.5 text-left"
                  >
                    <span className="text-lg text-white">{cat.label}</span>
                    <ArrowRight
                      className={`h-4 w-4 text-[#FF7A00] transition-transform duration-200 ${
                        expanded ? 'rotate-90' : ''
                      }`}
                    />
                  </button>

                  {expanded && (
                    <div className="space-y-5 pb-5 pl-2">
                      <Link
                        href={cat.href}
                        onClick={onClose}
                        tabIndex={open ? 0 : -1}
                        className="inline-flex items-center gap-2 text-sm text-[#FF7A00]"
                      >
                        All {cat.label}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {cat.columns.map((col) => (
                        <div key={col.heading} className="space-y-2">
                          <p className="type-kicker text-[#8B96A7]">{col.heading}</p>
                          <div className="space-y-1.5">
                            {col.links.map((link) => (
                              <Link
                                key={`${link.href}-${link.label}`}
                                href={link.href}
                                onClick={onClose}
                                tabIndex={open ? 0 : -1}
                                className="block rounded-[2px] border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white"
                              >
                                <div className="flex items-center justify-between">
                                  <span>{link.label}</span>
                                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7A00]" />
                                </div>
                                {link.detail && (
                                  <p className="mt-0.5 text-xs text-[#8B96A7]">{link.detail}</p>
                                )}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-6">
            <Link
              href="/client-portal"
              onClick={onClose}
              tabIndex={open ? 0 : -1}
              className="btn-tafm-outline-dark text-xs"
            >
              Client Portal
            </Link>
            <Link
              href="/contact"
              onClick={onClose}
              tabIndex={open ? 0 : -1}
              className="btn-tafm-primary text-xs"
            >
              Request Proposal
            </Link>
          </div>
        </div>
      </div>

      {/* Desktop Two-Pane Mega Menu (>= lg) */}
      <div className="hidden h-[calc(100dvh-var(--header-h))] lg:flex">
        {/* Left Category Rail */}
        <nav
          aria-label="Mega menu categories"
          className="w-[270px] shrink-0 overflow-y-auto border-r border-white/10 bg-[#0B132B]/60 py-10 xl:w-[300px]"
        >
          <ul className="space-y-1 px-6">
            {MEGA_MENU_CATEGORIES.map((cat) => {
              const isActive = cat.id === activeId;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onMouseEnter={() => setActiveId(cat.id)}
                    onClick={() => setActiveId(cat.id)}
                    className={`flex w-full items-center justify-between rounded-[2px] px-4 py-3 text-left transition-colors ${
                      isActive
                        ? 'bg-[#1C2541] text-white'
                        : 'text-[#CBD2DE] hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="text-[15px]">{cat.label}</span>
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-transform ${
                        isActive ? 'scale-125 bg-[#FF7A00]' : 'bg-transparent'
                      }`}
                    />
                  </button>
                </li>
              );
            })}

            <li className="mt-4 border-t border-white/10 pt-4">
              <ul className="space-y-1.5">
                <li>
                  <Link
                    href="/client-portal"
                    onClick={onClose}
                    tabIndex={open ? 0 : -1}
                    className="flex items-center justify-between rounded-[2px] px-4 py-2.5 text-sm text-[#CBD2DE] transition-colors hover:bg-white/5 hover:text-white"
                  >
                    <span>Client Portal (TAFM CAFM)</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7A00]" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/log-a-job"
                    onClick={onClose}
                    tabIndex={open ? 0 : -1}
                    className="flex items-center justify-between rounded-[2px] border border-[#FF7A00]/50 bg-[#FF7A00]/10 px-4 py-2.5 text-sm text-white transition-colors hover:bg-[#FF7A00] hover:text-[#0B132B]"
                  >
                    <span>Log a Job</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    onClick={onClose}
                    tabIndex={open ? 0 : -1}
                    className="flex items-center justify-between rounded-[2px] px-4 py-2.5 text-sm text-[#CBD2DE] transition-colors hover:bg-white/5 hover:text-white"
                  >
                    <span>Contact Us</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
                  </Link>
                </li>
              </ul>
            </li>
          </ul>
        </nav>

        {/* Right Panel: Columns + Feature Plate */}
        <div className="relative min-w-0 flex-1 overflow-hidden">
          {MEGA_MENU_CATEGORIES.map((cat) => {
            const isActive = cat.id === activeId;
            return (
              <div
                key={cat.id}
                role="region"
                aria-label={cat.label}
                className={`absolute inset-0 flex overflow-y-auto transition-all duration-300 ${
                  isActive
                    ? 'pointer-events-auto translate-x-0 opacity-100'
                    : 'pointer-events-none translate-x-3 opacity-0'
                }`}
              >
                <div className="flex-1 px-10 py-10 xl:px-14">
                  <div className="mb-8">
                    <span className="type-kicker text-[#FF7A00]">{cat.label}</span>
                    <Link
                      href={cat.href}
                      onClick={onClose}
                      tabIndex={isActive && open ? 0 : -1}
                      className="group mt-2 inline-flex items-center gap-2.5 text-2xl text-white transition-colors hover:text-[#FF7A00] xl:text-3xl"
                    >
                      <span>All {cat.label}</span>
                      <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  </div>

                  <div
                    className={`grid gap-8 ${
                      cat.columns.length >= 3
                        ? 'grid-cols-2 xl:grid-cols-3'
                        : cat.columns.length === 2
                        ? 'grid-cols-2'
                        : 'grid-cols-1 max-w-md'
                    }`}
                  >
                    {cat.columns.map((col) => (
                      <div key={col.heading}>
                        <p className="type-kicker mb-4 text-[#8B96A7]">{col.heading}</p>
                        <ul className="space-y-1">
                          {col.links.map((link) => (
                            <li key={`${link.href}-${link.label}`}>
                              <Link
                                href={link.href}
                                onClick={onClose}
                                tabIndex={isActive && open ? 0 : -1}
                                className="group/item -mx-3 block rounded-[2px] border border-transparent px-3 py-2 transition-colors hover:border-white/10 hover:bg-white/[0.05]"
                              >
                                <span className="flex items-center justify-between gap-2 text-sm text-white group-hover/item:text-[#FF7A00]">
                                  <span>{link.label}</span>
                                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover/item:opacity-100" />
                                </span>
                                {link.detail && (
                                  <span className="mt-0.5 block text-xs leading-snug text-[#8B96A7]">
                                    {link.detail}
                                  </span>
                                )}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right-hand Feature Image Plate */}
                <div className="relative hidden w-[320px] shrink-0 border-l border-white/10 xl:block 2xl:w-[370px]">
                  <Image
                    src={cat.feature.image}
                    alt={cat.feature.title}
                    fill
                    sizes="370px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070D1F] via-[#070D1F]/80 to-[#070D1F]/25" />
                  <div className="absolute inset-x-0 bottom-0 p-8">
                    <span className="type-kicker text-[#FF7A00]">{cat.feature.eyebrow}</span>
                    <p className="mt-2 text-lg text-white">{cat.feature.title}</p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#CBD2DE]">
                      {cat.feature.body}
                    </p>
                    <Link
                      href={cat.feature.href}
                      onClick={onClose}
                      tabIndex={isActive && open ? 0 : -1}
                      className="mt-5 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#FF7A00] hover:underline"
                    >
                      {cat.feature.cta}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
