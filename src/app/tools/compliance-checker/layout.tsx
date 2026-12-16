import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'UK Building Statutory Compliance Checker | TAFM Tools',
  description:
    'Check statutory FM compliance obligations across fire safety, EICR fixed wire testing, Legionella ACOP L8, commercial gas, and F-Gas.',
  path: '/tools/compliance-checker',
  keywords: ['building compliance checklist uk', 'statutory compliance checker', 'facilities compliance uk'],
});

export default function ComplianceCheckerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
