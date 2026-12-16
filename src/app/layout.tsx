import type { Metadata } from 'next';
import { workSans } from './fonts';
import './globals.css';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { TAFM_BRAND } from '@/data/tafm-data';
import { SITE_URL } from '@/lib/seo';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';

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
    images: [{ url: '/images/tafm-hero-building-hd.webp', width: 1408, height: 792, alt: 'TAFM commercial headquarters at dusk' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TAFM | Total Assured Facilities Management',
    description: TAFM_BRAND.description,
    images: ['/images/tafm-hero-building-hd.webp'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: TAFM_BRAND.legalName,
    alternateName: TAFM_BRAND.name,
    url: SITE_URL,
    telephone: TAFM_BRAND.phone.display,
    email: TAFM_BRAND.emails.enquiries,
    description: TAFM_BRAND.description,
    areaServed: 'GB',
    logo: `${SITE_URL}/icon.svg`,
  };

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: TAFM_BRAND.legalName,
    alternateName: TAFM_BRAND.name,
    url: SITE_URL,
  };

  return (
    <html lang="en-GB" className={workSans.variable}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                analytics_storage: 'denied',
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                wait_for_update: 500
              });
              gtag('js', new Date());
            `,
          }}
        />
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-TBTVKQVB"
        />
      </head>
      <body className="min-h-screen bg-[#0B132B] text-[#F4F5F7] antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[2px] focus:bg-[#FF7A00] focus:px-4 focus:py-2 focus:text-sm focus:text-[#0B132B]"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <GoogleAnalytics />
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
