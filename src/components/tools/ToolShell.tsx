import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface ToolShellProps {
  kicker: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function ToolShell({ kicker, title, description, children }: ToolShellProps) {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-14 sm:py-20">
        <div className="tafm-container">
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#8B96A7] transition-colors hover:text-[#FF7A00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All TAFM FM Tools
          </Link>

          <div className="mt-6 flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
            <p className="type-kicker text-[#FF7A00]">{kicker}</p>
          </div>
          <h1 className="type-display mt-4 max-w-[18ch] text-white">{title}</h1>
          <p className="type-lead mt-4 max-w-[54ch] text-[#CBD2DE]">{description}</p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="tafm-container">{children}</div>
      </section>
    </div>
  );
}
