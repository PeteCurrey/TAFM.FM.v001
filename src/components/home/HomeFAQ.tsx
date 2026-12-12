'use client';

import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { HOME_FAQS } from '@/data/tafm-data';
import { ScrollBatchScope } from '@/components/motion/RevealPrimitives';

export function HomeFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-28">
      <ScrollBatchScope className="tafm-container">
        <div className="grid gap-12 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
              <p className="type-kicker text-[#465066]">Questions</p>
            </div>
            <h2 className="type-h2 mt-4 text-[#0B132B]">
              Facilities management, explained clearly.
            </h2>
            <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-[#465066]">
              Practical answers on commercial contracts, SFG20 maintenance planning, statutory
              auditing, and mobilisation across UK estates.
            </p>
          </div>

          <div className="divide-y divide-[#0B132B]/12 border-y border-[#0B132B]/12 lg:col-span-8">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={faq.question} data-reveal className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="group touch-target flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="text-base text-[#0B132B] transition-colors group-hover:text-[#FF7A00] sm:text-lg">
                      {faq.question}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#0B132B]/15 bg-white text-[#0B132B] transition-colors group-hover:border-[#FF7A00]">
                      {isOpen ? (
                        <Minus className="h-4 w-4 text-[#FF7A00]" />
                      ) : (
                        <Plus className="h-4 w-4 text-[#FF7A00]" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-[#465066]">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </ScrollBatchScope>
    </section>
  );
}
