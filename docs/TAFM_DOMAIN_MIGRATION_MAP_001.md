# TAFM — Legacy Domain Migration Map & Google Search Console Plan

**Document ID:** `TAFM_DOMAIN_MIGRATION_MAP_001`  
**Scope:** Historical *EntireFM*, *EntireCAFM*, and *The Asset Finance Marketplace* search identities on `tafm.co.uk`

---

## 1. Migration & HTTP Status Policy

- **Rule 1 (No Blanket Homepage Redirects):** Never mass-redirect defunct Asset Finance or EntireCAFM software URLs to `/` (soft-404 penalty and entity confusion).
- **Rule 2 (Equivalent FM Services -> `301`):** Historical **EntireFM** service/sector/compliance paths with direct TAFM equivalents should receive targeted `301` redirects once legacy path logs are exported from GSC.
- **Rule 3 (Unrelated Legacy Propositions -> `404` / `410`):** Defunct **The Asset Finance Marketplace** and **EntireCAFM SaaS** URLs currently return HTTP `404` with `noindex` via our branded [not-found.tsx](file:///Users/petercurrey/Desktop/Projects/Websites/TAFM/src/app/not-found.tsx) (or can be upgraded to explicit `410 Gone` for confirmed dead finance slugs in `next.config.ts` once GSC's indexed URL list is exported).

---

## 2. URL-by-URL Migration Register

| Legacy Brand / Proposition | Example / Pattern | TAFM Equivalent? | Recommended HTTP Treatment | Target / Notes |
| :--- | :--- | :--- | :---: | :--- |
| **EntireFM** | `/services/mechanical-and-electrical`, `/hvac`, `/hard-fm` | Yes | `301` | Map to `/services/mechanical-electrical`, `/services/hvac-contractor`, `/services/hard-services` |
| **EntireFM** | `/sectors/*`, `/compliance/*`, `/locations/*` | Yes | `301` | Map to matching TAFM `/sectors/*`, `/compliance/*`, `/locations/*` slugs |
| **The Asset Finance Marketplace** | `/asset-finance`, `/hire-purchase`, `/finance-lease`, `/equipment-finance`, `/lenders` | **No** | **`410 Gone` / `404 noindex`** | Must never redirect finance intent to FM services |
| **EntireCAFM** | `/entirecafm`, `/cafm-software`, `/pricing`, `/features`, `/login` | **No** (except client portal) | **`410 Gone` / `404 noindex`** | Keep `/client-portal` strictly for TAFM FM clients |
| **Sitemap (`sitemap.xml`)** | Active `72` URLs | Canonical TAFM FM only | `200 OK` | Verified zero asset-finance or EntireCAFM URLs present |

---

## 3. Google Search Console Action Plan

> **Important:** Resubmitting `sitemap.xml` alone does **not** immediately clear legacy search results. Execute all 6 steps in order after switching Vercel's Primary Domain to `https://tafm.co.uk`:

1. **Verify Domain Property (`sc-domain:tafm.co.uk`):** DNS TXT record (`google-site-verification=0hrqGvIESgYB0uoMO-SKeA0oPrjP8xZIg3HeE2JggM8`) is already live. Confirm access in GSC.
2. **Submit Updated Sitemap:** Submit `https://tafm.co.uk/sitemap.xml` (`72` canonical URLs).
3. **Inspect & Request Re-Indexing:** Run **URL Inspection** on `/`, `/services`, `/services/hard-services`, `/services/soft-services`, `/sectors`, `/compliance`, `/tools`, `/about`, and `/contact`; verify Google-selected canonical equals `https://tafm.co.uk/...` and click **Request Indexing**.
4. **Investigate Duplicate Canonicals:** Check **Pages -> Alternate page with proper canonical tag** and **Duplicate, Google chose different canonical** reports for `www.tafm.co.uk` vs `tafm.co.uk` until `308` `www -> apex` takes effect.
5. **Legacy URL Audit & Removals:** Export all indexed legacy *Asset Finance* / *EntireCAFM* URLs from GSC **Pages -> Not indexed / Indexed**; use GSC **Removals -> Temporary Removal** for any high-visibility stale finance snippets, and add `410 Gone` rules for persistent finance URLs.
6. **Monitor Backlink Equity:** Review **Links -> Top linked pages** in GSC; preserve any legitimate UK business/FM backlinks pointing to valid FM equivalents via `301`, while leaving unrelated finance links to expire on `404`/`410`.
