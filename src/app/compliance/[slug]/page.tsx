import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, FileCheck2 } from 'lucide-react';
import { COMPLIANCE_GUIDES } from '@/data/tafm-services-data';
import { TAFM_BRAND } from '@/data/tafm-data';
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_URL } from '@/lib/seo';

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

  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <Link href="/compliance" className="type-kicker text-[#FF7A00] hover:underline">
            &larr; TAFM Compliance Centre
          </Link>
          <h1 className="type-display mt-5 max-w-[16ch] text-white">{guide.title}</h1>
          <p className="mt-4 text-sm uppercase tracking-[0.14em] text-[#8B96A7]">
            {guide.regulation} · {guide.frequency}
          </p>
          <p className="type-lead mt-5 max-w-[54ch] text-[#CBD2DE]">{guide.summary}</p>
        </div>
      </section>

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
