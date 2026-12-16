import React from 'react';
import type { Metadata } from 'next';
import { HeroSection } from '@/components/home/HeroSection';
import { ServicePillarsBar } from '@/components/home/ServicePillarsBar';
import { NationalCoverageSplit } from '@/components/home/NationalCoverageSplit';
import { ApproachStrip } from '@/components/home/ApproachStrip';
import { EstateSelector } from '@/components/home/EstateSelector';
import { ComplianceAndFleet } from '@/components/home/ComplianceAndFleet';
import { SectorsOverview } from '@/components/home/SectorsOverview';
import { HomeFAQ } from '@/components/home/HomeFAQ';
import { HOME_FAQS } from '@/data/tafm-data';
import { buildFaqJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'TAFM | National Facilities Management Company UK',
  description:
    'TAFM delivers integrated hard and soft facilities management, M&E engineering, planned preventative maintenance, and statutory compliance across the UK.',
  path: '/',
  keywords: [
    'facilities management company uk',
    'national facilities management',
    'integrated facilities management',
    'hard and soft facilities management',
  ],
});

export default function HomePage() {
  const faqJsonLd = buildFaqJsonLd(HOME_FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <HeroSection />
      <ServicePillarsBar />
      <NationalCoverageSplit />
      <ApproachStrip />
      <EstateSelector />
      <ComplianceAndFleet />
      <SectorsOverview />
      <HomeFAQ />
    </>
  );
}
