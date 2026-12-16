import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-[82vh] bg-[#0B132B] px-6 py-28 text-[#F4F5F7] md:px-14 lg:px-20 flex items-center">
      <div className="mx-auto w-full max-w-[1160px]">
        <p className="type-eyebrow text-[#FF7A00]">404 : PAGE NOT FOUND</p>
        <h1 className="type-display mt-4 max-w-[16ch] text-white">
          This page has moved or is no longer active.
        </h1>
        <p className="type-body mt-6 max-w-[54ch] text-white/75">
          You have reached Total Assured Facilities Management (TAFM), a nationwide UK
          hard and soft facilities management provider. Use the links below to explore
          our services, statutory compliance guides, or free FM planning tools.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#FF7A00] px-6 py-3.5 text-[14px] tracking-[0.02em] text-[#0B132B] transition hover:bg-[#ff8f26]"
          >
            Return to Homepage
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[14px] tracking-[0.02em] text-white transition hover:border-white/60"
          >
            Explore FM Services
          </Link>
          <Link
            href="/compliance"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[14px] tracking-[0.02em] text-white transition hover:border-white/60"
          >
            Compliance Guides
          </Link>
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[14px] tracking-[0.02em] text-white transition hover:border-white/60"
          >
            Free FM Tools
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[14px] tracking-[0.02em] text-white transition hover:border-white/60"
          >
            Contact TAFM
          </Link>
        </div>
      </div>
    </main>
  );
}
