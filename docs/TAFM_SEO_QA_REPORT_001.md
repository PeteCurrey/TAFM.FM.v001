# TAFM — Phase 08: SEO Quality Assurance Report & Outstanding Issues Register

**Document ID:** `TAFM_SEO_QA_REPORT_001`  
**Verification Date:** 16 December 2026  
**Environment Verified:** Local production build (`npx tsc --noEmit && npm run build`, Next.js 15.5.29, `83/83` static pages) + `.next/server/app` rendered HTML inspection.

---

## 1. Automated QA Checks Executed (Observed Results)

| Check | Scope | Result | Notes |
| :--- | :--- | :---: | :--- |
| **TypeScript Type Check** | `npx tsc --noEmit` | **PASS** | `0` errors |
| **Production Build** | `npm run build` | **PASS** | `83/83` static pages generated |
| **Canonical Tag Verification** | 15 sampled routes in `.next/server/app/*.html` | **PASS** | All 15 output self-referencing `<link rel="canonical" href="https://tafm.co.uk...">` |
| **Unique Titles & Descriptions** | 8 `/tools/*` + 7 core/dynamic routes | **PASS** | `0` duplicate titles; all descriptions present |
| **JSON-LD Validation** | `Organization`, `WebSite`, `Service`, `TechArticle`, `BreadcrumbList`, `FAQPage` | **PASS** | Every `<script type="application/ld+json">` parsed as valid JSON |
| **Custom 404 Page** | `.next/server/app/_not-found.html` | **PASS** | Renders branded TAFM 404 (`This page has moved or is no longer active`) |

---

## 2. Final Acceptance Criteria & Outstanding-Issues Register

| ID | Criterion / Issue | Status | Action Required |
| :---: | :--- | :---: | :--- |
| **QA-01** | Correct TAFM site is live on `tafm.co.uk` | **Partial** | Live site serves older Dec 12 build (64 sitemap URLs) & redirects apex -> `www`. Deploy current build and lock canonical host in Vercel. |
| **QA-02** | Legacy *Asset Finance Marketplace* / *EntireCAFM* index cleanup | **Pending** | Resubmit `sitemap.xml` in Google Search Console and request re-indexing of top FM URLs after deployment. |
| **QA-03** | GA4 & Bing Webmaster Tools active | **Pending** | `GoogleAnalytics.tsx` (`tel:`/`mailto:` click tracking) is implemented in code, gated on `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Add ID in Vercel env vars and test live Real-Time events + form submissions. |
| **QA-04** | ESLint non-interactive config | **Pending** | `npm run lint` prompted interactively (`next lint` deprecated in Next 16). Migrate to `eslint.config.mjs` via `@next/codemod`. |
| **QA-05** | Oversized source images (`>500 KB`) | **Open (Medium)** | 18 images in `public/images/` exceed 500 KB (up to 979 KB). Losslessly compress / convert to WebP in next media pass. |
| **QA-06** | Contextual body cross-linking & Knowledge Centre articles | **Open (Medium)** | Implement the 12 editorial articles in `TAFM_EDITORIAL_CALENDAR_001.md` and contextual service <-> sector <-> compliance links. |

---

## 3. SEO Reporting Framework (Monthly KPIs)

Track monthly in Google Search Console, GA4, and Bing Webmaster Tools:
1. Organic impressions (non-branded vs branded `TAFM`)
2. Organic clicks & CTR by page type (`/services`, `/sectors`, `/compliance`, `/tools`, `/locations`)
3. Average ranking positions for Top 50 priority UK FM keywords
4. Indexed pages vs submitted `sitemap.xml` (`72+` URLs) & crawl errors (`404` / `5xx`)
5. Core Web Vitals (`LCP`, `INP`, `CLS` on mobile & desktop)
6. Referring domains & UK trade citations
7. Conversion events: `/contact` submissions, `/log-a-job` submissions, `phone_click`, `email_click`, `/tools/*` PDF/email completions, and organic conversion rate.
