import type { Metadata } from 'next';
import { workSans } from './fonts';
import './globals.css';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { TAFM_BRAND } from '@/data/tafm-data';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://tafm.co.uk';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'TAFM | Total Assured Facilities Management | Nationwide UK FM',
    template: '%s | TAFM',
  },
  description: TAFM_BRAND.description,
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    siteName: 'TAFM: Total Assured Facilities Management',
    title: 'TAFM | Facilities managed. Standards delivered.',
    description: TAFM_BRAND.description,
    images: [{ url: '/images/tafm-hero-building.jpg', width: 1408, height: 792, alt: 'TAFM commercial headquarters at dusk' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TAFM | Total Assured Facilities Management',
    description: TAFM_BRAND.description,
    images: ['/images/tafm-hero-building.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: TAFM_BRAND.legalName,
    alternateName: TAFM_BRAND.name,
    url: SITE_URL,
    telephone: TAFM_BRAND.phone.display,
    email: TAFM_BRAND.emails.enquiries,
    description: TAFM_BRAND.description,
    areaServed: 'GB',
  };

  return (
    <html lang="en-GB" className={workSans.variable}>
      <body className="min-h-screen bg-[#0B132B] text-[#F4F5F7] antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[2px] focus:bg-[#FF7A00] focus:px-4 focus:py-2 focus:text-sm focus:text-[#0B132B]"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SmoothScroll>
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
