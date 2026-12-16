# TAFM — Production SEO Validation & Analytics QA Report

**Document ID:** `TAFM_SEO_PRODUCTION_QA_001`  
**Validation Date:** 16 December 2026  
**Scope:** Live production HTTP checks (`tafm.co.uk` & `www.tafm.co.uk`), full 72-URL live sitemap crawl, local production build (`83/83` pages), and consent-aware analytics verification.

---

## 1. Live Production HTTP & Redirect Test Results (Observed)

| Test URL | Hop Chain | Final Status | Title / Identity | Canonical Tag | Asset Finance? |
| :--- | :--- | :---: | :--- | :--- | :---: |
| `http://tafm.co.uk/` | `308` -> `https://tafm.co.uk/` -> `308` -> `https://www.tafm.co.uk/` | `200` | `TAFM \| National Facilities Management Company UK` | `https://tafm.co.uk` | No |
| `https://tafm.co.uk/` | `308` -> `https://www.tafm.co.uk/` | `200` | `TAFM \| National Facilities Management Company UK` | `https://tafm.co.uk` | No |
| `http://www.tafm.co.uk/` | `308` -> `https://www.tafm.co.uk/` | `200` | `TAFM \| National Facilities Management Company UK` | `https://tafm.co.uk` | No |
| `https://www.tafm.co.uk/` | Direct | `200` | `TAFM \| National Facilities Management Company UK` | `https://tafm.co.uk` | No |
| `/services/mechanical-electrical` | Direct on `www` | `200` | `Mechanical & Electrical Engineering \| UK Commercial FM \| TAFM` | `https://tafm.co.uk/services/mechanical-electrical` | No |
| `/services/hvac-contractor` | Direct on `www` | `200` | `HVAC & Air Conditioning \| UK Commercial FM \| TAFM` | `https://tafm.co.uk/services/hvac-contractor` | No |
| `/services/drone-services/roof-inspections` | Direct on `www` | `200` | `Roof & Gutter Condition Surveys \| TAFM Aerial Inspection` | `https://tafm.co.uk/services/drone-services/roof-inspections` | No |
| `/sectors/logistics-facilities-management` | Direct on `www` | `200` | `Logistics & Distribution Facilities Management \| TAFM UK` | `https://tafm.co.uk/sectors/logistics-facilities-management` | No |
| `/locations/london` | Direct on `www` | `200` | `Facilities Management London \| TAFM` | `https://tafm.co.uk/locations/london` | No |
| `/compliance/fire-risk-assessment` | Direct on `www` | `200` | `Fire Risk Assessment (FRA) \| TAFM` | `https://tafm.co.uk/compliance/fire-risk-assessment` | No |
| `/tools/asset-scanner` | Direct on `www` | `200` | `SFG20 Asset Scanner & Plant Identifier \| TAFM Tools` | `https://tafm.co.uk/tools/asset-scanner` | No |
| `/contact` | Direct on `www` | `200` | `Contact TAFM \| TAFM` | `https://tafm.co.uk/contact` | No |
| `/non-existent-test-404`, `/asset-finance`, `/entirecafm` | Direct on `www` | **`404`** | Custom TAFM 404 (`noindex=true`) | None | No |
| `/robots.txt` | Direct on `www` | `200` | `Allow: /` + `Sitemap: https://tafm.co.uk/sitemap.xml` | N/A | No |
| `/sitemap.xml` | Direct on `www` | `200` | `72` `<loc>` URLs (`hasAssetFinance=false`) | N/A | No |

---

## 2. Full 72-URL Live Sitemap Crawl & Post-Crawl Code Fixes

- **All 72 URLs in `https://www.tafm.co.uk/sitemap.xml`** returned **`200 OK`** with **zero** Asset Finance content (`FAILURES: 0`).
- **Caught & Fixed Locally:** 10 static routes (`/approach`, `/academy`, `/glossary`, `/lobby`, `/suppliers`, `/client-portal`, `/log-a-job`, `/careers`, `/privacy`, `/terms`) were missing `<link rel="canonical">` on live production. Added `alternates: { canonical }` to all 10 routes in the local codebase; ready for deployment.

---

## 3. Analytics & Consent Readiness

- **GTM Container:** `GTM-TBTVKQVB` is installed in `src/app/layout.tsx`.
- **Consent Mode v2 Implemented:** Default `analytics_storage: 'denied'` / `ad_storage: 'denied'` runs before `gtm.js`, paired with an unobtrusive consent dialog in `GoogleAnalytics.tsx` (`tafm_analytics_consent`).
- **Optional Direct GA4 Property:** `NEXT_PUBLIC_GA_MEASUREMENT_ID` is supported in `GoogleAnalytics.tsx` and `.env.example` (not fabricated).
- **Tracked Events:** `phone_click`, `email_click`, `client_portal_interaction`, `enquiry_submit`, `proposal_request`.
- **Internal / Dev Traffic Exclusion:** Requests on `localhost`, `127.0.0.1`, `*.vercel.app`, or browsers flagged with `?internal_traffic=1` emit `traffic_type: 'internal'` so GA4 Data Filters can exclude QA/internal visits cleanly.
