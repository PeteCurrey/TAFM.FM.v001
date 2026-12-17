import React from 'react';
import Link from 'next/link';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { TafmLogo } from '@/components/brand/TafmLogo';
import { TAFM_BRAND } from '@/data/tafm-data';

const FOOTER_SECTORS = [
  'Commercial',
  'Retail',
  'Industrial',
  'Healthcare',
  'Education',
  'Public Sector',
  'Property',
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#070D1F] text-[#F4F5F7]">
      {/* Closing Banner matching TAFM Homepage Reference */}
      <div className="border-t border-white/10 bg-[#0B132B]">
        <div className="tafm-container py-16 sm:py-20">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
              <TafmLogo variant="dark" />
              <span aria-hidden="true" className="hidden h-10 w-px bg-white/15 sm:block" />
              <p className="type-h3 max-w-xl text-[#F4F5F7]">
                Let&apos;s build a better managed environment, together.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/contact" className="btn-tafm-primary">
                Get in Touch
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
              <a href={TAFM_BRAND.phone.href} className="btn-tafm-outline-dark">
                <Phone className="h-4 w-4 text-[#FF7A00]" />
                {TAFM_BRAND.phone.display}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Sector Strip */}
      <div className="border-y border-white/10 bg-[#091024]">
        <div className="tafm-container py-4">
          <ul className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs uppercase tracking-[0.12em] text-[#8B96A7]">
            {FOOTER_SECTORS.map((sector) => (
              <li key={sector} className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#FF7A00]" />
                <Link href="/sectors" className="transition-colors hover:text-white">
                  {sector}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Main Sitemap */}
      <div className="tafm-container py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <p className="type-kicker text-[#8B96A7]">TAFM</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#8B96A7]">
              Total Assured Facilities Management delivers planned preventative maintenance,
              mechanical and electrical engineering, and statutory compliance across UK commercial
              estates.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-[#CBD2DE]">
              <li className="flex items-start gap-2.5 text-[#8B96A7]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                <span>{TAFM_BRAND.coverageNote}</span>
              </li>
              <li>
                <a
                  href={TAFM_BRAND.phone.href}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 text-[#FF7A00]" />
                  {TAFM_BRAND.phone.display}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${TAFM_BRAND.emails.enquiries}`}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 text-[#FF7A00]" />
                  {TAFM_BRAND.emails.enquiries}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="type-kicker text-[#8B96A7]">Services</p>
            <ul className="mt-4 space-y-2 text-sm text-[#CBD2DE]">
              <li><Link href="/services/hard-services" className="hover:text-[#FF7A00]">Total Hard FM</Link></li>
              <li><Link href="/services/mechanical-electrical" className="hover:text-[#FF7A00]">Mechanical &amp; Electrical</Link></li>
              <li><Link href="/services/ppm" className="hover:text-[#FF7A00]">Planned Maintenance</Link></li>
              <li><Link href="/services/hvac-contractor" className="hover:text-[#FF7A00]">HVAC &amp; Air Con</Link></li>
              <li><Link href="/services/cleaning-services" className="hover:text-[#FF7A00]">Commercial Cleaning</Link></li>
              <li><Link href="/services/drone-services" className="hover:text-[#FF7A00]">Drone Services</Link></li>
              <li><Link href="/services" className="hover:text-[#FF7A00]">All Services</Link></li>
            </ul>
          </div>

          <div>
            <p className="type-kicker text-[#8B96A7]">Sectors &amp; Locations</p>
            <ul className="mt-4 space-y-2 text-sm text-[#CBD2DE]">
              <li><Link href="/sectors/commercial-facilities-management" className="hover:text-[#FF7A00]">Commercial Offices</Link></li>
              <li><Link href="/sectors/industrial-facilities-management" className="hover:text-[#FF7A00]">Industrial</Link></li>
              <li><Link href="/sectors/logistics-facilities-management" className="hover:text-[#FF7A00]">Logistics</Link></li>
              <li><Link href="/locations/london" className="hover:text-[#FF7A00]">London</Link></li>
              <li><Link href="/locations/manchester" className="hover:text-[#FF7A00]">Manchester</Link></li>
              <li><Link href="/locations/birmingham" className="hover:text-[#FF7A00]">Birmingham</Link></li>
              <li><Link href="/locations" className="hover:text-[#FF7A00]">All UK Locations</Link></li>
            </ul>
          </div>

          <div>
            <p className="type-kicker text-[#8B96A7]">Resources</p>
            <ul className="mt-4 space-y-2 text-sm text-[#CBD2DE]">
              <li><Link href="/lobby" className="hover:text-[#FF7A00]">The TAFM Lobby</Link></li>
              <li><Link href="/resources" className="hover:text-[#FF7A00]">Resource Hub</Link></li>
              <li><Link href="/tools" className="hover:text-[#FF7A00]">FM Tools &amp; Calculators</Link></li>
              <li><Link href="/compliance" className="hover:text-[#FF7A00]">Compliance Centre</Link></li>
              <li><Link href="/academy" className="hover:text-[#FF7A00]">TAFM Academy</Link></li>
              <li><Link href="/glossary" className="hover:text-[#FF7A00]">FM Glossary</Link></li>
            </ul>
          </div>

          <div>
            <p className="type-kicker text-[#8B96A7]">Company &amp; Portals</p>
            <ul className="mt-4 space-y-2 text-sm text-[#CBD2DE]">
              <li><Link href="/about" className="hover:text-[#FF7A00]">About TAFM</Link></li>
              <li><Link href="/approach" className="hover:text-[#FF7A00]">Our Approach</Link></li>
              <li><Link href="/suppliers" className="hover:text-[#FF7A00]">Partner Network</Link></li>
              <li><Link href="/login" className="hover:text-[#FF7A00]">Portal Sign In</Link></li>
              <li><Link href="/client-portal" className="hover:text-[#FF7A00]">Client Portal</Link></li>
              <li><Link href="/log-a-job" className="hover:text-[#FF7A00]">Log a Job</Link></li>
              <li><Link href="/careers" className="hover:text-[#FF7A00]">Careers</Link></li>
              <li><Link href="/legal" className="hover:text-[#FF7A00]">Legal &amp; Governance</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#8B96A7] sm:flex-row sm:items-center">
          <p>
            &copy; {year} {TAFM_BRAND.legalName} ({TAFM_BRAND.name}). All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/legal/privacy" className="hover:text-[#FF7A00]">Privacy</Link>
            <Link href="/legal/cookies" className="hover:text-[#FF7A00]">Cookies</Link>
            <Link href="/legal/terms-of-business" className="hover:text-[#FF7A00]">Terms</Link>
            <Link href="/legal/modern-slavery" className="hover:text-[#FF7A00]">Modern Slavery</Link>
            <Link href="/legal" className="hover:text-[#FF7A00]">All Policies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
