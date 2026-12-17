import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SECTOR_DETAILS } from '@/data/tafm-sectors-locations';
import { SECTOR_RICH_PROFILES } from '@/data/tafm-sector-profiles';
import { SectorDetailSections } from '@/components/sectors/SectorDetailSections';
import { TAFM_BRAND } from '@/data/tafm-data';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';

export function generateStaticParams() {
  return Object.keys(SECTOR_DETAILS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sector = SECTOR_DETAILS[slug];
  if (!sector) return { title: 'Sector Not Found' };
  return buildPageMetadata({
    title: `${sector.title} | TAFM UK`,
    description: `${sector.intro} Delivered nationwide by TAFM (Total Assured Facilities Management).`,
    path: `/sectors/${slug}`,
    ogImage: SECTOR_RICH_PROFILES[slug]?.image,
  });
}

export default async function SectorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sector = SECTOR_DETAILS[slug];
  if (!sector) notFound();

  const profile = SECTOR_RICH_PROFILES[slug];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: sector.title,
    provider: {
      '@type': 'Organization',
      name: TAFM_BRAND.legalName,
      alternateName: TAFM_BRAND.name,
    },
    areaServed: 'GB',
    description: sector.intro,
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Sectors', path: '/sectors' },
    { name: sector.title, path: `/sectors/${slug}` },
  ]);

  return (
    <div className="bg-[#0B132B] text-[#F4F5F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <PageHero
        variant="half"
        kicker={sector.category}
        title={sector.title}
        lead={`${sector.headline} ${sector.intro}`}
        imageSrc={profile.image}
        imageAlt={profile.imageAlt}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Sectors', href: '/sectors' },
          { label: sector.title },
        ]}
        primaryCta={{ label: 'Discuss Your Estate', href: '/contact' }}
        secondaryCta={{ label: TAFM_BRAND.phone.display, href: TAFM_BRAND.phone.href }}
      />

      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="type-kicker text-[#FF7A00]">Operating Reality</p>
            <h2 className="type-h3 mt-3 text-[#0B132B]">
              Why sector context shapes the contract
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#465066]">
              {profile.operationalStatement}
            </p>
            <ul className="mt-6 space-y-2.5">
              {profile.operationalRealities.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#0B132B]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <p className="type-kicker text-[#465066]">Priority Engineering &amp; FM Scopes</p>
            <ul className="mt-5 space-y-3">
              {sector.priorities.map((p) => (
                <li
                  key={p}
                  className="flex items-start gap-3 rounded-[4px] border border-[#0B132B]/12 bg-white p-4 text-sm text-[#0B132B]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <SectorDetailSections sectorTitle={sector.title} profile={profile} />
    </div>
  );
}
