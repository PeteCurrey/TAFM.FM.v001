import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Facilities Management Estate Health Check | TAFM Tools',
  description:
    'Assess reactive-to-planned maintenance ratios, statutory compliance gaps, and contractor governance across your UK property portfolio.',
  path: '/tools/fm-health-check',
  keywords: ['facilities management health check', 'fm audit tool uk', 'estate maintenance assessment'],
});

export default function FmHealthCheckLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
