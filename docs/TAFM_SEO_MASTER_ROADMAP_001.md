# TAFM — Phase 08: Master SEO Programme Roadmap

**Document ID:** `TAFM_SEO_MASTER_ROADMAP_001`  
**Brand & Domain:** TAFM (Total Assured Facilities Management) — `https://tafm.co.uk/`

---

## Programme Deliverables Index

| Phase | Deliverable | Status |
| :---: | :--- | :--- |
| **01** | `docs/TAFM_SEO_AUDIT_001.md` | Complete |
| **02** | `docs/TAFM_KEYWORD_RESEARCH_001.md`, `docs/TAFM_COMPETITOR_ANALYSIS_001.md`, `docs/TAFM_SEARCH_INTENT_MAP_001.md` | Complete |
| **03** | `docs/TAFM_SEO_ARCHITECTURE_001.md`, `docs/TAFM_URL_MAP_001.md`, `docs/TAFM_INTERNAL_LINKING_STRATEGY_001.md` | Complete |
| **04** | `docs/TAFM_CONTENT_STRATEGY_001.md`, `docs/TAFM_PAGE_CONTENT_MASTER_001.md`, `docs/TAFM_EDITORIAL_CALENDAR_001.md` | Complete |
| **05** | `docs/TAFM_TECHNICAL_SEO_IMPLEMENTATION_001.md` (+ codebase implementation) | Complete (Local Build Verified) |
| **06** | `docs/TAFM_OFF_PAGE_SEO_001.md`, `docs/TAFM_DIGITAL_PR_CAMPAIGNS_001.md` | Complete |
| **07** | `docs/TAFM_AI_SEARCH_STRATEGY_001.md` | Complete |
| **08** | `docs/TAFM_SEO_MASTER_ROADMAP_001.md`, `docs/TAFM_SEO_QA_REPORT_001.md`, `docs/TAFM_90_DAY_GROWTH_PLAN_001.md` | Complete |

---

## Owner Decisions & Outstanding Operational Actions

1. **Canonical Host Lock in Vercel:** Align Vercel Primary Domain + `NEXT_PUBLIC_SITE_URL` so apex (`tafm.co.uk`) and `www.tafm.co.uk` do not split signals.
2. **Production Deployment:** Deploy the updated local codebase (83 static pages, canonicals, 8 `/tools/*` metadata layouts, custom 404, JSON-LD) to Vercel.
3. **Analytics & Search Console:** Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel, verify Bing Webmaster Tools, and submit `sitemap.xml` in Google Search Console to clear legacy *Asset Finance Marketplace* / *EntireCAFM* search index cache.
4. **Geographic Expansion Verification:** Confirm active UK service delivery for Scotland (`Edinburgh`, `Glasgow`), Wales (`Cardiff`), and Northern Ireland (`Belfast`) before publishing nation-level landing pages.
5. **Keyword Volume Export:** Connect Google Keyword Planner / Ahrefs / Semrush to populate exact UK monthly search volumes and KD scores in `TAFM_KEYWORD_RESEARCH_001.md`.
