import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { LOCATION_DETAILS } from '@/data/tafm-sectors-locations';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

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

  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <Link href="/locations" className="type-kicker text-[#FF7A00] hover:underline">
            &larr; All UK Locations
          </Link>
          <p className="type-kicker mt-6 text-[#8B96A7]">{loc.region}</p>
          <h1 className="type-display mt-3 max-w-[16ch] text-white">
            Facilities Management in {loc.city}.
          </h1>
          <p className="type-lead mt-5 max-w-[48ch] text-[#CBD2DE]">{loc.headline}</p>
          <p className="mt-4 max-w-[56ch] text-sm leading-relaxed text-[#8B96A7]">{loc.intro}</p>
        </div>
      </section>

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
