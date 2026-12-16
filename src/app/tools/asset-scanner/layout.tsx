import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'SFG20 Asset Scanner & Plant Identifier | TAFM Tools',
  description:
    'Upload plant nameplates or compliance certificates to identify equipment specifications and align with UK SFG20 maintenance regimes.',
  path: '/tools/asset-scanner',
  keywords: ['sfg20 asset scanner', 'plant nameplate ocr', 'commercial asset compliance uk'],
});

export default function AssetScannerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
