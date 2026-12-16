import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Annual UK FM Compliance Calendar Generator | TAFM Tools',
  description:
    'Generate a 12-month statutory inspection and testing calendar covering EICR, emergency lighting, Legionella, TM44, and gas safety.',
  path: '/tools/compliance-calendar',
  keywords: ['fm compliance calendar', 'statutory inspection schedule uk', 'building compliance planner'],
});

export default function ComplianceCalendarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
