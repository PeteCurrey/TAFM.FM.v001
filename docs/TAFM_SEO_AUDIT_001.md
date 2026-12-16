# TAFM — Phase 01: Complete SEO & Technical Audit

**Document ID:** `TAFM_SEO_AUDIT_001`  
**Target Domain:** `https://tafm.co.uk/` (currently resolving to `https://www.tafm.co.uk/`)  
**Brand:** TAFM (Total Assured Facilities Management)  
**Audit Date:** 16 December 2026  
**Scope:** Live DNS, HTTP/TLS, search index state, and full Next.js 15 App Router codebase (`/Users/petercurrey/Desktop/Projects/Websites/TAFM`)

---

## 1. Executive Summary

The TAFM (Total Assured Facilities Management) Next.js 15 App Router application **is** live on Vercel (`ns1.vercel-dns.com`, `ns2.vercel-dns.com`) and serves the intended facilities management website. However, organic search visibility is currently undermined by two severe structural issues:

1. **Domain Identity & Legacy Index Conflict:** Search engine results for `site:tafm.co.uk` and `"tafm.co.uk"` still surface the domain's **previous occupant**: *TAFM (The Asset Finance Marketplace)* alongside *EntireCAFM* software references. Because no `301`/`308` redirects or `410 Gone` rules exist for historical asset-finance URLs, and Google has not yet completed re-indexing the new FM site, `tafm.co.uk` suffers from severe entity confusion.
2. **Apex vs `www` Canonical Split:** Live Vercel DNS/routing issues a `308 Permanent Redirect` from `https://tafm.co.uk/` to `https://www.tafm.co.uk/` (and a 2-hop redirect `http://tafm.co.uk` -> `https://tafm.co.uk/` -> `https://www.tafm.co.uk/`). Despite `www.tafm.co.uk` being the live serving host, `src/app/layout.tsx` (`metadataBase`), `src/app/sitemap.ts`, `src/app/robots.ts`, and `og:image` all hardcode `https://tafm.co.uk` (non-www), and **no route outputs a `<link rel="canonical">` tag**.

In addition, 8 interactive `/tools/*` pages are `'use client'` components without exported metadata (inheriting duplicate homepage titles/descriptions), there is no `not-found.tsx` page, no GA4/analytics instrumentation is installed, and several images in `public/images/` exceed 500 KB (up to 979 KB).

### Audit Scorecard

| Dimension | Score | Rating | Key Driver |
| :--- | :---: | :--- | :--- |
| **Technical SEO** | **54 / 100** | Needs Work | Apex/`www` mismatch, missing `<link rel="canonical">`, no 404 page, no legacy URL handling |
| **On-Page SEO** | **62 / 100** | Fair | Strong SSR & H1 structure on core pages; 8 `/tools/*` routes have duplicate root metadata |
| **Content** | **68 / 100** | Good Foundation | 72+ routes exist, but thin/overlapping commercial copy, no editorial Knowledge Centre articles, unverified proof gaps |
| **Authority** | **15 / 100** | Critical Gap | Entity conflict with *The Asset Finance Marketplace* & *EntireCAFM*; no UK FM citation/backlink base |
| **Conversion Optimisation** | **74 / 100** | Good | Clear CTAs, `/contact`, `/log-a-job`, and 8 interactive FM tools; lacks GA4/conversion tracking |

---

## 2. Critical Initial Investigation: Live Domain & Index State

### 2.1 DNS & Hosting Configuration (Verified Live)
- **Apex (`tafm.co.uk`) A Records:** `64.29.17.65`, `64.29.17.1` (Vercel Anycast)
- **AAAA Records:** None configured
- **`www.tafm.co.uk` Records:** `64.29.17.1`, `216.198.79.1` (Vercel)
- **Nameservers:** `ns1.vercel-dns.com.`, `ns2.vercel-dns.com.`
- **TXT Record:** `"google-site-verification=0hrqGvIESgYB0uoMO-SKeA0oPrjP8xZIg3HeE2JggM8"` (Google Search Console DNS verification is already present)
- **Hosting Platform:** Vercel (`server: Vercel`, edge node `lhr1` London)

### 2.2 Apex vs `www` & HTTP-to-HTTPS Behaviour
Live `curl -sIL` checks revealed:
- `http://tafm.co.uk` -> `308 Permanent Redirect` -> `https://tafm.co.uk/` -> `308 Permanent Redirect` -> `https://www.tafm.co.uk/` (`200 OK`) — **2-hop redirect chain**.
- `https://tafm.co.uk/` -> `308 Permanent Redirect` -> `https://www.tafm.co.uk/` (`200 OK`).
- `https://www.tafm.co.uk/` -> `200 OK` (HSTS enabled: `strict-transport-security: max-age=63072000`).

### 2.3 Deployment Drift (Live vs Local Codebase)
- **Live deployment (`https://www.tafm.co.uk/`):** Serves `<title>TAFM | Total Assured Facilities Management | Nationwide UK FM</title>` and `og:image: https://tafm.co.uk/images/tafm-hero-building.jpg`. Its `sitemap.xml` lastmod is `2026-12-12T13:06:46Z` with **64 `<loc>` entries**.
- **Local codebase:** Built `83` static pages with **72 `<loc>` entries** in `src/app/sitemap.ts` (newer local additions including expanded sector/tool updates have not yet been deployed to production).

### 2.4 Root Cause of Conflicting Search Results
Live web search for `site:tafm.co.uk` and `"tafm.co.uk"` shows Google's index still attributes `tafm.co.uk` to **TAFM (The Asset Finance Marketplace)** — a UK equipment finance marketplace — along with **EntireCAFM** software references.  
**Root cause:** The domain previously hosted The Asset Finance Marketplace (and linked to EntireCAFM). Although the new TAFM Facilities Management build was deployed to Vercel on 12 December 2026, search engines have not yet recrawled all URLs, and legacy asset-finance URLs currently return unhandled 404s without domain-level entity disambiguation or Search Console re-indexing requests.

---

## 3. Comprehensive 17-Point Technical SEO Audit

1. **Robots.txt and XML Sitemap Generation:**  
   - `src/app/robots.ts` serves `/robots.txt` allowing `/` and pointing to `https://tafm.co.uk/sitemap.xml`.  
   - `src/app/sitemap.ts` dynamically generates 72 URLs locally (64 on live), **but** omits `/tools/*` (8 interactive tools), `/privacy`, `/terms`, `/lobby`, `/suppliers`, `/client-portal`, `/log-a-job`, and `/careers`. Worse, it outputs `https://tafm.co.uk/...` while the live host redirects to `https://www.tafm.co.uk/`.
2. **Canonical URL Implementation:**  
   - **Missing.** Zero routes define `alternates.canonical`. Live HTML contains no `<link rel="canonical">` tag.
3. **Page Titles and Meta Descriptions:**  
   - 24 route files export `metadata` or `generateMetadata`.  
   - **8 `/tools/*` pages** (`asset-scanner`, `capex-planner`, `compliance-calendar`, `compliance-checker`, `fm-health-check`, `fm-roi-calculator`, `ppm-estimator`, `ppm-schedule-builder`) have `'use client'` at line 1 and export **no metadata**, causing duplicate root titles/descriptions across all 8 pages.  
   - `src/app/page.tsx` relies on `layout.tsx` defaults rather than explicit homepage metadata.
4. **Heading Hierarchy and Semantic HTML:**  
   - Verified every page template (`HeroSection`, `ToolShell`, `services/[slug]`, `sectors/[slug]`, `compliance/[slug]`, `locations/[slug]`, etc.) renders a single `<h1>`. Heading hierarchy is clean overall.
5. **Indexability and Crawlability:**  
   - No accidental `noindex` directives found. All 83 static pages render full HTML via Next.js App Router SSG. However, Google still holds legacy Asset Finance URLs in its index.
6. **Internal Linking and Orphan Pages:**  
   - `ExploreNavigation.tsx` provides strong top-level navigation to services, sectors, compliance, locations, and tools. However, contextual cross-linking between services, sectors, compliance guides, and tools within body copy is minimal, and `/lobby`, `/suppliers`, `/glossary`, `/academy` have weak inbound internal link equity.
7. **Image Optimisation and Accessibility:**  
   - All images use `next/image` (no raw `<img>` tags) with AVIF/WebP configured in `next.config.ts`.  
   - **18 source images** in `public/images/` exceed 500 KB (up to `979 KB` for `tafm-rooftop-condenser-plant-deck.jpg` and `926 KB` for `tafm-building-safety-facade.jpg`), increasing build/cache weight.  
   - `og:image` in `layout.tsx` still points to `tafm-hero-building.jpg` instead of the newer HD hero `tafm-hero-building-hd.webp`.
8. **Core Web Vitals:**  
   - `HeroSection.tsx` preloads the hero image (`fetchPriority` / `imageSrcSet`) and `Work_Sans` (`woff2`), which supports strong LCP.  
   - **Risk:** GSAP + Lenis smooth scroll runs globally (`SmoothScroll.tsx`), adding main-thread JS execution that should be monitored for INP on mobile devices.
9. **Mobile Responsiveness:**  
   - Responsive Tailwind layout across breakpoints; skip-to-content link is present in `layout.tsx`.
10. **JavaScript Rendering and Search Engine Accessibility:**  
    - All core marketing, service, sector, compliance, and location routes are statically pre-rendered (`x-nextjs-prerender: 1`) with full HTML content in the initial document response.
11. **Broken Links, Redirect Chains and 404 Responses:**  
    - All 72 sitemap URLs and internal `href="/..."` links passed local `200 OK` verification.  
    - **Issue:** `http://tafm.co.uk` -> `https://tafm.co.uk/` -> `https://www.tafm.co.uk/` is a 2-hop redirect chain.  
    - **Issue:** No custom `src/app/not-found.tsx` exists; legacy asset-finance URLs hit a generic 404 with no helpful FM navigation.
12. **Structured Data and Schema Markup:**  
    - `Organization` JSON-LD exists in `layout.tsx`.  
    - `Service` JSON-LD exists on `services/[slug]` and `services/drone-services/[slug]`, and `sectors/[slug]` includes JSON-LD.  
    - **Missing:** `WebSite` (with SearchAction if applicable), `BreadcrumbList` across all inner pages, `FAQPage` on FAQ-bearing service/home pages, and `Article` / `TechArticle` on compliance/knowledge pages.
13. **Open Graph and Social Metadata:**  
    - Root `openGraph` exists in `layout.tsx`, plus Twitter card tags are missing/incomplete on individual inner pages, and `og:url` / `og:image` reference `tafm.co.uk` instead of the canonical host.
14. **Pagination and URL Parameter Handling:**  
    - No paginated archives currently exist; clean static slugs are used throughout.
15. **Security and HTTPS Configuration:**  
    - Valid TLS, HSTS (`max-age=63072000`), and Vercel edge delivery.
16. **Website Accessibility:**  
    - `lang="en-GB"`, skip link, and `alt` attributes on `next/image` components are implemented.
17. **Existing Google Analytics and Search Console Integrations:**  
    - **Google Search Console:** DNS TXT verification record is present (`google-site-verification=0hrqGvIESgYB0uoMO-SKeA0oPrjP8xZIg3HeE2JggM8`).  
    - **Google Analytics 4 / GTM:** **Not installed.** Zero tracking scripts (`gtag`, `googletagmanager`, `@vercel/analytics`) exist in `src/`.

---

## 4. Prioritised Issues Summary

### Critical Issues (Fix Immediately)
1. **Resolve Apex vs `www` Canonical Mismatch:** Decide canonical host (`https://tafm.co.uk` vs `https://www.tafm.co.uk`), align Vercel primary domain redirect to eliminate the 2-hop HTTP->apex->www chain, and match `metadataBase`, `sitemap.ts`, `robots.ts`, and `Organization` JSON-LD to that exact host.
2. **Clear Legacy Entity Conflict (*The Asset Finance Marketplace* & *EntireCAFM*):** Submit updated `sitemap.xml` in Google Search Console, request indexing of core TAFM FM URLs, and handle legacy asset-finance paths cleanly (`410` or targeted `301` where appropriate — never silently redirect unrelated finance terms to unrelated FM services if irrelevant).
3. **Add `alternates.canonical` Across All Indexable Routes:** Prevent duplicate-host indexing between apex, `www`, and query-parameter URLs.

### High-Priority Improvements
4. **Fix Duplicate Metadata on 8 `/tools/*` Client Pages:** Split each tool into a Server Component `page.tsx` (exporting unique `metadata` + canonical) wrapping a Client Component.
5. **Deploy Latest Local Build to Production:** Production currently serves 64 sitemap URLs vs 72+ locally.
6. **Install GA4 + Conversion Event Tracking:** Track contact form submissions, `/log-a-job` submissions, `tel:02046170228` clicks, `mailto:enquiries@tafm.co.uk` clicks, and tool PDF/email completions.
7. **Create Custom `src/app/not-found.tsx`:** Provide branded TAFM navigation when users or crawlers hit legacy or mistyped URLs.
8. **Expand Structured Data:** Add `WebSite`, `BreadcrumbList`, `FAQPage` (where visible FAQs exist), and `Service` on `/services` hub and compliance pages.

### Medium-Priority Improvements
9. **Optimise Oversized Source Images:** Compress the 18 images in `public/images/` over 500 KB and update `og:image` to `tafm-hero-building-hd.webp` (or JPEG/PNG social derivative at 1200x630).
10. **Include `/tools/*` in `sitemap.ts`:** Indexable free FM tools are high-value link magnets and mid-funnel entry points.
11. **Build Contextual Internal Linking:** Connect services <-> sectors <-> compliance guides <-> interactive tools.

### Existing SEO Strengths
- Clean, descriptive, keyword-aligned URL hierarchy (`/services/[slug]`, `/sectors/[slug]`, `/compliance/[slug]`, `/locations/[slug]`).
- Full server-side static rendering (`83/83` pages) with `lang="en-GB"`.
- Single `<h1>` discipline across templates.
- DNS TXT verification for Google Search Console already configured.
- Zero `entirefm` or `entirecafm` brand leaks in the local TAFM codebase.

---

## 5. Domain Migration & Rebrand Risks

| Risk | Likelihood | Impact | Mitigation |
| :--- | :---: | :---: | :--- |
| **Google retains Asset Finance entity classification** | High | High | Consistent `Organization` schema (`Total Assured Facilities Management`), GSC sitemap resubmission, UK FM citations, and clean `410` for defunct finance endpoints. |
| **Apex/`www` split dilutes PageRank** | High | High | Standardise Vercel primary domain + `metadataBase` + `<link rel="canonical">` to one canonical origin. |
| **Unverified claims trigger trust/E-E-A-T penalties** | Medium | High | Keep all accreditations, response times, and coverage claims strictly aligned with owner-verified facts. |

---

## 6. Recommended Implementation Roadmap

1. **Phase 02:** National Keyword Intelligence & UK FM Competitor Analysis.
2. **Phase 03:** Definitive SEO Architecture, URL Map & Internal Linking Strategy *(requires owner sign-off before code edits)*.
3. **Phase 04:** Premium British-English SEO Content Master & Knowledge Centre Editorial Calendar.
4. **Phase 05:** Technical SEO Implementation (canonicals, tool metadata, `not-found.tsx`, JSON-LD, sitemap/robots alignment, image optimisation) + production build/verification.
5. **Phase 06:** Authority, UK FM Digital PR & Citation Building.
6. **Phase 07:** AI Search & Answer Engine Visibility Strategy.
7. **Phase 08:** GA4/GSC Tracking Validation, QA Crawl & 90-Day Growth Operating Plan.
