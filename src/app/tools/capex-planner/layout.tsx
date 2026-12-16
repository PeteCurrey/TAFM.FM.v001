import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Plant Lifecycle & CapEx Replacement Planner | TAFM Tools',
  description:
    'Forecast multi-year capital expenditure for commercial boilers, chillers, AHUs, roofs, and electrical distribution infrastructure.',
  path: '/tools/capex-planner',
  keywords: ['commercial capex planner', 'hvac lifecycle replacement', 'building plant capex forecast'],
});

export default function CapexPlannerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
