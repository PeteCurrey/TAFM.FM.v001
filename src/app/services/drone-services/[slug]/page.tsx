import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { DRONE_SERVICES } from '@/data/tafm-services-data';
import { DRONE_RICH_PROFILES } from '@/data/tafm-service-profiles';
import { ServiceDetailSections } from '@/components/services/ServiceDetailSections';
import { TAFM_BRAND } from '@/data/tafm-data';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export function generateStaticParams() {
  return Object.keys(DRONE_SERVICES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = DRONE_SERVICES[slug];
  if (!item) return { title: 'Drone Service Not Found' };
  return buildPageMetadata({
    title: `${item.title} | TAFM Aerial Inspection`,
    description: `${item.intro} Delivered nationwide by TAFM.`,
    path: `/services/drone-services/${slug}`,
  });
}

export default async function DroneServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = DRONE_SERVICES[slug];
  if (!item) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: item.title,
    provider: {
      '@type': 'Organization',
      name: TAFM_BRAND.legalName,
      alternateName: TAFM_BRAND.name,
    },
    areaServed: 'GB',
    description: item.intro,
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Drone Services', path: '/services/drone-services' },
    { name: item.title, path: `/services/drone-services/${slug}` },
  ]);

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

      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <Link href="/services/drone-services" className="type-kicker text-[#FF7A00] hover:underline">
            &larr; All Drone Services
          </Link>
          <h1 className="type-display mt-5 max-w-[16ch] text-white">{item.title}</h1>
          <p className="type-lead mt-5 max-w-[48ch] text-[#CBD2DE]">{item.headline}</p>
          <p className="mt-4 max-w-[56ch] text-sm leading-relaxed text-[#8B96A7]">{item.intro}</p>
        </div>
      </section>

      <section className="bg-white py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container max-w-4xl">
          <p className="type-kicker text-[#465066]">Survey Deliverables</p>
          <h2 className="type-h2 mt-3 text-[#0B132B]">What you receive</h2>
          <ul className="mt-8 space-y-4">
            {item.deliverables.map((d) => (
              <li
                key={d}
                className="flex items-start gap-3 rounded-[4px] border border-[#0B132B]/12 bg-[#F5F4F0] p-5 text-sm text-[#0B132B]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <Link href="/contact" className="btn-tafm-primary">
              Schedule a Drone Survey
              <ArrowRight className="btn-arrow h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <ServiceDetailSections
        serviceTitle={item.title}
        editorialHeading={`${item.title} for Commercial Estates`}
        editorialParagraphs={[
          `${item.intro} By capturing high-resolution visual and radiometric data without scaffolding or cherry-pickers, TAFM reduces survey time and eliminates unnecessary disruption to occupied sites.`,
          'All annotated defect reports, roof orthomosaics, and thermal plates are indexed directly against your building assets inside the TAFM CAFM Portal so remedial fabric or HVAC works can be scoped accurately.',
        ]}
        assetGroups={DRONE_RICH_PROFILES}
        faqs={[
          {
            question: `How does ${item.title} avoid scaffolding costs?`,
            answer:
              'Commercial drone surveys capture close-up roof, facade, and high-level plant imagery from the air, identifying exact defect locations before any rope access or scaffold is booked.',
          },
          {
            question: 'Are TAFM drone operations CAA authorised?',
            answer:
              'Yes. All flights are planned and executed by CAA-authorised commercial pilots with full site risk assessments, airspace checks, and public liability insurance.',
          },
          {
            question: 'Can TAFM carry out the remedial repairs identified in the survey?',
            answer:
              'Yes. Because TAFM integrates drone diagnostics with Hard FM, roofing, and IRATA rope access teams, we can scope and complete remedial works directly.',
          },
        ]}
      />
    </div>
  );
}
