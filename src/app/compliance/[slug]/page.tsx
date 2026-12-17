import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, FileCheck2 } from 'lucide-react';
import { COMPLIANCE_GUIDES } from '@/data/tafm-services-data';
import { TAFM_BRAND } from '@/data/tafm-data';
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_URL } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';

const COMPLIANCE_IMAGES: Record<string, string> = {
  'fixed-wire-testing-eicr': '/images/efm/entirefm-distribution-board-testing-2000w.webp',
  'emergency-lighting-testing': '/images/efm/entirefm-switchgear-inspection-2000w.webp',
  'fire-risk-assessment': '/images/efm/entirefm-corporate-corridor-2000w.webp',
  'legionella-acop-l8': '/images/efm/entirefm-plumbing-booster-set-2000w.webp',
  'commercial-gas-safety': '/images/efm/entirefm-hvac-plantroom-pumps-2000w.webp',
};

export function generateStaticParams() {
  return Object.keys(COMPLIANCE_GUIDES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = COMPLIANCE_GUIDES[slug];
  if (!guide) return { title: 'Compliance Guide Not Found' };
  return buildPageMetadata({
    title: guide.title,
    description: guide.summary,
    path: `/compliance/${slug}`,
  });
}

export default async function ComplianceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = COMPLIANCE_GUIDES[slug];
  if (!guide) notFound();

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: guide.title,
    description: guide.summary,
    url: `${SITE_URL}/compliance/${slug}`,
    publisher: {
      '@type': 'Organization',
      name: TAFM_BRAND.legalName,
      url: SITE_URL,
    },
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Compliance', path: '/compliance' },
    { name: guide.title, path: `/compliance/${slug}` },
  ]);

  const heroImg =
    COMPLIANCE_IMAGES[guide.slug] || '/images/efm/entirefm-distribution-board-testing-2000w.webp';

  return (
    <div className="bg-[#0B132B] text-[#F4F5F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <PageHero
        variant="half"
        kicker={`${guide.regulation} · ${guide.frequency}`}
        title={guide.title}
        lead={guide.summary}
        imageSrc={heroImg}
        imageAlt={`${guide.title} statutory compliance engineering`}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Compliance Centre', href: '/compliance' },
          { label: guide.title },
        ]}
        primaryCta={{ label: 'Compliance Checker', href: '/tools/compliance-checker' }}
      />

      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container grid gap-10 lg:grid-cols-2">
          <div>
            <p className="type-kicker text-[#465066]">Duty Holder Responsibilities</p>
            <h2 className="type-h3 mt-3 text-[#0B132B]">Key statutory requirements</h2>
            <ul className="mt-6 space-y-3">
              {guide.duties.map((duty) => (
                <li
                  key={duty}
                  className="flex items-start gap-3 rounded-[4px] border border-[#0B132B]/12 bg-white p-4 text-sm text-[#0B132B]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                  <span>{duty}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="type-kicker text-[#465066]">Audit Evidence</p>
            <h2 className="type-h3 mt-3 text-[#0B132B]">Records archived in TAFM CAFM</h2>
            <ul className="mt-6 space-y-3">
              {guide.evidence.map((ev) => (
                <li
                  key={ev}
                  className="flex items-start gap-3 rounded-[4px] border border-[#0B132B]/12 bg-white p-4 text-sm text-[#0B132B]"
                >
                  <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                  <span>{ev}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link href="/contact" className="btn-tafm-primary">
                Book a Compliance Audit
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
