import React from 'react';
import { HeroSection } from '@/components/home/HeroSection';
import { ServicePillarsBar } from '@/components/home/ServicePillarsBar';
import { NationalCoverageSplit } from '@/components/home/NationalCoverageSplit';
import { ApproachStrip } from '@/components/home/ApproachStrip';
import { EstateSelector } from '@/components/home/EstateSelector';
import { ComplianceAndFleet } from '@/components/home/ComplianceAndFleet';
import { SectorsOverview } from '@/components/home/SectorsOverview';
import { HomeFAQ } from '@/components/home/HomeFAQ';

export default function HomePage() {
  return (
    <>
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
