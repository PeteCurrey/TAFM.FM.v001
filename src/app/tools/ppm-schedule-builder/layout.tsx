import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'PPM Schedule Builder (SFG20 Aligned) | TAFM Tools',
  description:
    'Build a structured annual planned preventative maintenance schedule for UK commercial buildings, HVAC, electrical, and life-safety plant.',
  path: '/tools/ppm-schedule-builder',
  keywords: ['ppm schedule builder', 'sfg20 maintenance schedule', 'planned preventative maintenance uk'],
});

export default function PpmScheduleBuilderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
