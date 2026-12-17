import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { LOCATION_DETAILS } from '@/data/tafm-sectors-locations';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';

const LOCATION_IMAGES: Record<string, string> = {
  london: '/images/efm/locations/london-hero.webp',
  manchester: '/images/efm/locations/manchester-hero.webp',
  birmingham: '/images/efm/locations/birmingham-hero.webp',
  sheffield: '/images/efm/locations/sheffield-hero.webp',
  liverpool: '/images/efm/locations/liverpool-hero.webp',
  nottingham: '/images/efm/locations/nottingham-hero.webp',
  derby: '/images/efm/locations/derby-hero.webp',
};

export function generateStaticParams() {
  return Object.keys(LOCATION_DETAILS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loc = LOCATION_DETAILS[slug];
  if (!loc) return { title: 'Location Not Found' };
  return buildPageMetadata({
    title: `Facilities Management ${loc.city}`,
    description: loc.intro,
    path: `/locations/${slug}`,
  });
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loc = LOCATION_DETAILS[slug];
  if (!loc) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Locations', path: '/locations' },
    { name: loc.city, path: `/locations/${slug}` },
  ]);

  const heroImg =
    LOCATION_IMAGES[loc.slug] || '/images/efm/entirefm-london-millennium-bridge-hero.jpg';

  return (
    <div className="bg-[#0B132B] text-[#F4F5F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <PageHero
        variant="half"
        kicker={loc.region}
        title={`Facilities Management in ${loc.city}.`}
        lead={`${loc.headline} ${loc.intro}`}
        imageSrc={heroImg}
        imageAlt={`${loc.city} commercial estate managed by TAFM`}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'UK Locations', href: '/locations' },
          { label: loc.city },
        ]}
        primaryCta={{ label: `Discuss ${loc.city} Estates`, href: '/contact' }}
      />

      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container max-w-4xl">
          <p className="type-kicker text-[#465066]">Local Operating Conditions</p>
          <h2 className="type-h2 mt-3 text-[#0B132B]">
            How TAFM operates across {loc.city}
          </h2>
          <ul className="mt-8 space-y-4">
            {loc.conditions.map((c) => (
              <li
                key={c}
                className="flex items-start gap-3 rounded-[4px] border border-[#0B132B]/12 bg-white p-5 text-sm text-[#0B132B]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <Link href="/contact" className="btn-tafm-primary">
              Request a {loc.city} Estate Review
              <ArrowRight className="btn-arrow h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
