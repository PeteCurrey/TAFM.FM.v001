import type { Metadata } from 'next';
import { FmToolsSuite } from '@/components/tools/FmToolsSuite';

export const metadata: Metadata = {
  title: 'Interactive FM Tools',
  description:
    'TAFM interactive facilities management tools: SFG20 PPM Schedule Builder, Statutory Compliance Screening, and Portfolio Reactive Spend Breakdown.',
};

export default function ToolsPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
            <p className="type-kicker text-[#FF7A00]">Interactive FM Suite</p>
          </div>
          <h1 className="type-display mt-5 max-w-[16ch] text-white">
            TAFM Engineering &amp; Planning Tools.
          </h1>
          <p className="type-lead mt-6 max-w-[54ch] text-[#CBD2DE]">
            Practical planning utilities to structure planned preventative maintenance and screen
            statutory compliance across your commercial estate.
          </p>
        </div>
      </section>

      <section className="bg-[#0B132B] py-16 sm:py-24">
        <div className="tafm-container">
          <FmToolsSuite />
        </div>
      </section>
    </div>
  );
}
