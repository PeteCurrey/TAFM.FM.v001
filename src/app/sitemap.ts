import type { MetadataRoute } from 'next';
import {
  COMPLIANCE_GUIDES,
  DRONE_SERVICES,
  SERVICE_DETAILS,
} from '@/data/tafm-services-data';
import {
  LOCATION_DETAILS,
  SECTOR_DETAILS,
} from '@/data/tafm-sectors-locations';
import { LEGAL_POLICIES } from '@/lib/legal/legal-content-registry';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://tafm.co.uk';

  const staticRoutes = [
    '',
    '/services',
    '/services/drone-services',
    '/approach',
    '/sectors',
    '/compliance',
    '/locations',
    '/resources',
    '/tools',
    '/tools/asset-scanner',
    '/tools/ppm-schedule-builder',
    '/tools/compliance-checker',
    '/tools/fm-health-check',
    '/tools/ppm-estimator',
    '/tools/fm-roi-calculator',
    '/tools/capex-planner',
    '/tools/compliance-calendar',
    '/academy',
    '/glossary',
    '/lobby',
    '/suppliers',
    '/client-portal',
    '/log-a-job',
    '/careers',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/legal',
    '/legal/cookies',
    '/legal/complaints',
    '/legal/data-rights',
  ];

  const dynamicRoutes = [
    ...Object.keys(SERVICE_DETAILS).map((s) => `/services/${s}`),
    ...Object.keys(DRONE_SERVICES).map((s) => `/services/drone-services/${s}`),
    ...Object.keys(COMPLIANCE_GUIDES).map((s) => `/compliance/${s}`),
    ...Object.keys(SECTOR_DETAILS).map((s) => `/sectors/${s}`),
    ...Object.keys(LOCATION_DETAILS).map((s) => `/locations/${s}`),
    ...Object.keys(LEGAL_POLICIES).map((s) => `/legal/${s}`),
  ];

  return [...staticRoutes, ...dynamicRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.8,
  }));
}
