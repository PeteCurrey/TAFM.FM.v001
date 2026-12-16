import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Outsourced Facilities Management ROI Calculator | TAFM',
  description:
    'Model potential cost consolidation, downtime reduction, and administrative savings from integrated facilities management.',
  path: '/tools/fm-roi-calculator',
  keywords: ['facilities management roi calculator', 'outsourced fm savings', 'integrated fm business case'],
});

export default function FmRoiCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
