# TAFM — Owner Action & Verification Register

**Document ID:** `TAFM_OWNER_ACTION_REGISTER_001`  
**Priority:** Critical Production & Commercial Governance Items

---

## 1. Critical Infrastructure & Deployment Actions (Owner / Vercel)

| ID | Action | Where | Why It Is Critical |
| :---: | :--- | :--- | :--- |
| **OWN-01** | **Switch Vercel Primary Domain to `tafm.co.uk`** and set `www.tafm.co.uk` to `308 Permanent Redirect` -> `https://tafm.co.uk` | Vercel -> Project -> Settings -> Domains | Currently `tafm.co.uk` redirects to `www.tafm.co.uk`, conflicting with `https://tafm.co.uk` canonicals and `sitemap.xml` and causing a 2-hop HTTP->apex->www chain. |
| **OWN-02** | **Verify `NEXT_PUBLIC_SITE_URL=https://tafm.co.uk`** in Vercel Production Env Vars | Vercel -> Settings -> Environment Variables | Guarantees canonicals, Open Graph URLs, JSON-LD, and `sitemap.xml` stay locked to apex. |
| **OWN-03** | **Deploy Latest Local Commit** (`10` added canonicals + Consent Mode v2 + event tracking) | GitHub (`main`) -> Vercel | Ensures all 72 sitemap URLs carry `<link rel="canonical">` and consent-aware GTM/GA4 events are live. |
| **OWN-04** | **Set `NEXT_PUBLIC_GA_MEASUREMENT_ID`** (or confirm GA4 tag inside `GTM-TBTVKQVB`) + enable GA4 Internal Traffic Data Filter (`traffic_type = internal`) | Vercel Env Vars / GTM / GA4 | Activates full GA4 reporting while excluding localhost/preview/internal QA traffic. |

---

## 2. Google Search Console Actions (Owner)

| ID | Action | Expected Outcome |
| :---: | :--- | :--- |
| **GSC-01** | Submit `https://tafm.co.uk/sitemap.xml` (`72` URLs) in GSC Domain Property (`sc-domain:tafm.co.uk`) | Signals canonical TAFM FM URL set to Googlebot. |
| **GSC-02** | Run URL Inspection + Request Indexing on `/`, `/services`, `/sectors`, `/compliance`, `/tools`, `/about`, `/contact` | Accelerates replacement of cached *Asset Finance Marketplace* / *EntireCAFM* snippets. |
| **GSC-03** | Export any remaining indexed Asset Finance / EntireCAFM URLs and submit temporary removals (or supply list for `410 Gone` rules) | Prevents unrelated legacy URLs lingering in Google SERPs. |

---

## 3. Commercial Capability & Accreditation Sign-Off (Owner)

| ID | Item Requiring Confirmation | Required Evidence / Decision |
| :---: | :--- | :--- |
| **COM-01** | **Gas Safe, NICEIC, SafeContractor/SSIP, CHAS, REFCOM/F-Gas** | Confirm which accreditations are held directly by TAFM vs approved supply-chain partners, and supply certificate numbers for compliance files. |
| **COM-02** | **BESA / SFG20 Licence** | Confirm active SFG20 licence or approve wording strictly as *"SFG20-aligned task standards"*. |
| **COM-03** | **IRATA Rope Access, BS 7121 Contract Lifts, CAA Drones, SIA Security** | Confirm vetted partner agreements and insurance scope; ensure copy clearly reflects partner delivery where not direct staff. |
| **COM-04** | **Scotland, Wales & Northern Ireland Coverage** | Confirm active engineer/partner dispatch capability before publishing regional landing pages beyond the 6 existing English cities. |
