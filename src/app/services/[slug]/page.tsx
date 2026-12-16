import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { SERVICE_DETAILS } from '@/data/tafm-services-data';
import { SERVICE_RICH_PROFILES } from '@/data/tafm-service-profiles';
import { TAFM_BRAND } from '@/data/tafm-data';
import { ServiceDetailSections } from '@/components/services/ServiceDetailSections';
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildPageMetadata } from '@/lib/seo';

export function generateStaticParams() {
  return Object.keys(SERVICE_DETAILS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICE_DETAILS[slug];
  if (!service) return { title: 'Service Not Found' };
  return buildPageMetadata({
    title: `${service.title} | UK Commercial FM`,
    description: `${service.intro} Delivered nationwide by TAFM (Total Assured Facilities Management).`,
    path: `/services/${slug}`,
    ogImage: service.image,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = SERVICE_DETAILS[slug];
  if (!service) notFound();

  const rich = SERVICE_RICH_PROFILES[slug];
  const related = service.relatedSlugs
    .map((s) => SERVICE_DETAILS[s])
    .filter(Boolean);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    provider: {
      '@type': 'Organization',
      name: TAFM_BRAND.legalName,
      alternateName: TAFM_BRAND.name,
    },
    areaServed: 'GB',
    description: service.intro,
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: service.title, path: `/services/${slug}` },
  ]);

  const faqJsonLd =
    rich?.faqs && rich.faqs.length > 0
      ? buildFaqJsonLd(rich.faqs)
      : null;

  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}

      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#8B96A7]">
              <Link href="/" className="hover:text-white">Home</Link>
              <span>/</span>
              <Link href="/services" className="hover:text-white">Services</Link>
              <span>/</span>
              <span className="text-[#FF7A00]">{service.title}</span>
            </nav>

            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-7 bg-[#FF7A00]" />
              <p className="type-kicker text-[#FF7A00]">{service.category}</p>
            </div>
            <h1 className="type-display mt-5 text-[#F4F5F7]">{service.title}</h1>
            <p className="type-lead mt-5 max-w-[46ch] text-white">{service.headline}</p>
            <p className="mt-4 max-w-[56ch] text-sm leading-relaxed text-[#CBD2DE]">
              {service.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-tafm-primary">
                Request a Proposal
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
              <a href={TAFM_BRAND.phone.href} className="btn-tafm-outline-dark">
                {TAFM_BRAND.phone.display}
              </a>
            </div>
          </div>

          <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] border border-white/10 lg:col-span-5">
            <Image
              src={service.image}
              alt={service.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-white py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="type-kicker text-[#465066]">Operational Scope</p>
            <h2 className="type-h2 mt-3 text-[#0B132B]">What TAFM delivers on site</h2>
            <ul className="mt-8 space-y-4">
              {service.scope.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-[4px] border border-[#0B132B]/10 bg-[#F5F4F0] p-4 text-sm text-[#0B132B]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[4px] border border-[#0B132B]/12 bg-[#0B132B] p-8 text-[#F4F5F7]">
              <ShieldCheck className="h-6 w-6 text-[#FF7A00]" />
              <p className="type-kicker mt-4 text-[#8B96A7]">Compliance &amp; Governance</p>
              <h3 className="type-h3 mt-2 text-white">Evidenced against the asset</h3>
              <p className="mt-4 text-sm leading-relaxed text-[#CBD2DE]">
                {service.complianceNote}
              </p>
              <div className="mt-6 border-t border-white/10 pt-5">
                <Link href="/compliance" className="tafm-text-link text-sm text-white">
                  View TAFM Compliance Centre
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ServiceDetailSections
        serviceTitle={service.title}
        editorialHeading={rich.editorialHeading}
        editorialParagraphs={rich.editorialParagraphs}
        assetGroups={rich.assetGroups}
        faqs={rich.faqs}
      />

      {related.length > 0 && (
        <section className="bg-[#0B132B] py-16 sm:py-20">
          <div className="tafm-container">
            <p className="type-kicker text-[#8B96A7]">Related Services</p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/services/${rel.slug}`}
                  className="tafm-card-hover rounded-[4px] border border-white/10 bg-[#1C2541] p-6"
                >
                  <span className="type-kicker text-[#FF7A00]">{rel.category}</span>
                  <h3 className="mt-2 text-lg text-white">{rel.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">{rel.headline}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
