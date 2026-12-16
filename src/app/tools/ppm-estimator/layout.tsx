import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Commercial PPM Budget & Cost Estimator | TAFM Tools',
  description:
    'Estimate indicative annual planned preventative maintenance budgets by building type, floor area, and asset complexity across the UK.',
  path: '/tools/ppm-estimator',
  keywords: ['ppm cost estimator', 'planned maintenance budget uk', 'commercial fm pricing estimator'],
});

export default function PpmEstimatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
