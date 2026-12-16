# TAFM — Phase 05: Technical SEO Implementation Log

**Document ID:** `TAFM_TECHNICAL_SEO_IMPLEMENTATION_001`  
**Implementation Date:** 16 December 2026  
**Design Impact:** Zero visual or animation regressions; approved TAFM brand system preserved.

---

## 1. Implemented Technical SEO Changes

### 1.1 Centralised SEO Utility (`src/lib/seo.ts`)
- Added `SITE_URL`, `DEFAULT_OG_IMAGE` (`/images/tafm-hero-building-hd.webp`), `buildPageMetadata()`, `buildBreadcrumbJsonLd()`, and `buildFaqJsonLd()`.
- Automatically prevents double `| TAFM | TAFM` titles when `title` already includes `TAFM`.
- Generates self-referencing `alternates.canonical` URLs, `openGraph`, and `twitter` metadata consistently from `NEXT_PUBLIC_SITE_URL`.

### 1.2 Root Layout & Homepage (`src/app/layout.tsx`, `src/app/page.tsx`)
- Added `WebSite` JSON-LD alongside `Organization` JSON-LD (including `logo` reference).
- Updated root `og:image` and `twitter:images` from legacy `tafm-hero-building.jpg` to `tafm-hero-building-hd.webp`.
- Added explicit homepage `metadata` with self-referencing canonical (`/`) and `FAQPage` JSON-LD generated from `HOME_FAQS` in `src/data/tafm-data.ts`.

### 1.3 Fixed Duplicate Metadata Across All 8 `/tools/*` Client Routes
Added Server Component `layout.tsx` metadata wrappers for:
- `src/app/tools/asset-scanner/layout.tsx`
- `src/app/tools/ppm-schedule-builder/layout.tsx`
- `src/app/tools/compliance-checker/layout.tsx`
- `src/app/tools/fm-health-check/layout.tsx`
- `src/app/tools/ppm-estimator/layout.tsx`
- `src/app/tools/fm-roi-calculator/layout.tsx`
- `src/app/tools/capex-planner/layout.tsx`
- `src/app/tools/compliance-calendar/layout.tsx`

### 1.4 Dynamic & Hub Route Canonicals + Structured Data
- Added `alternates.canonical` and `BreadcrumbList` JSON-LD to:
  - `src/app/services/[slug]/page.tsx` (+ `FAQPage` JSON-LD where `SERVICE_RICH_PROFILES[slug]?.faqs` exists)
  - `src/app/services/drone-services/[slug]/page.tsx`
  - `src/app/sectors/[slug]/page.tsx`
  - `src/app/compliance/[slug]/page.tsx` (+ `TechArticle` JSON-LD)
  - `src/app/locations/[slug]/page.tsx`
- Added `alternates.canonical` to `/services`, `/services/drone-services`, `/sectors`, `/compliance`, `/locations`, `/about`, `/contact`, `/resources`, `/tools`.

### 1.5 Custom Branded 404 Page (`src/app/not-found.tsx`)
- Created a TAFM-branded 404 page guiding visitors and crawlers away from defunct legacy domain paths toward `/`, `/services`, `/compliance`, `/tools`, and `/contact`.

### 1.6 GA4 Instrumentation (`src/components/analytics/GoogleAnalytics.tsx`, `.env.example`)
- Added env-gated `GoogleAnalytics` component (`NEXT_PUBLIC_GA_MEASUREMENT_ID`) with automatic `phone_click` (`tel:`) and `email_click` (`mailto:`) event tracking and `anonymize_ip: true`.

---

## 2. Deployment & Infrastructure Actions Required (Owner / Vercel Dashboard)
1. **Vercel Primary Domain Alignment:** Set `tafm.co.uk` (or `www.tafm.co.uk`) as the single Primary Domain in Vercel and set `NEXT_PUBLIC_SITE_URL` to match that exact origin so `308` redirects, `sitemap.xml`, `robots.txt`, and `<link rel="canonical">` all agree.
2. **Deploy Local Build to Production:** Push updated codebase to GitHub / Vercel so production updates from 64 sitemap URLs to 72+ routes and gains all canonicals, tool metadata, and schema.
3. **Set `NEXT_PUBLIC_GA_MEASUREMENT_ID`** in Vercel Environment Variables to activate GA4.
4. **Google Search Console:** Resubmit `sitemap.xml` and request re-indexing of `/`, `/services`, `/sectors`, `/compliance`, and `/tools` to clear legacy *Asset Finance Marketplace* / *EntireCAFM* search results.
