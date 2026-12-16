# TAFM — Phase 03: SEO Website Architecture & Landing Page Strategy

**Document ID:** `TAFM_SEO_ARCHITECTURE_001`  
**Status:** Proposed for Approval (Pre-Implementation Gate)  
**Canonical Host Recommendation:** Standardise on `https://tafm.co.uk` (or `https://www.tafm.co.uk` — must be locked in Vercel Primary Domain so apex and `www` never split signals). All URLs below assume one unified canonical origin.

---

## 1. Hierarchical Information Architecture

```
/ (Homepage — National UK Total Assured Facilities Management)
├── /about (Company Credibility, Governance & Accreditations)
├── /approach (Integrated Delivery Model, Self-Delivery & Mobilisation)
├── /services (Core FM Services Hub)
│   ├── /services/hard-services (Hard FM Hub)
│   ├── /services/mechanical-electrical
│   ├── /services/hvac-contractor
│   ├── /services/plumbing-gas
│   ├── /services/fire-emergency-systems
│   ├── /services/building-maintenance
│   ├── /services/working-at-height-rope-access-bmu
│   ├── /services/soft-services (Soft FM Hub)
│   ├── /services/cleaning-services
│   ├── /services/industrial-cleaning
│   ├── /services/security-services
│   ├── /services/grounds-maintenance
│   ├── /services/washroom-management
│   ├── /services/mobile-crane-hire
│   └── /services/drone-services (+ 8 specialist aerial survey pages)
├── /compliance (Statutory Compliance Hub)
│   ├── /compliance/fire-risk-assessment
│   ├── /compliance/fixed-wire-testing-eicr
│   ├── /compliance/emergency-lighting-testing
│   ├── /compliance/legionella-water-hygiene
│   └── /compliance/commercial-gas-safety
├── /sectors (Sectors Hub)
│   └── 10 sector pages (commercial, industrial, logistics, warehouse, retail, etc.)
├── /locations (UK National Coverage Hub)
│   ├── Existing 6 English hubs: london, manchester, birmingham, leeds, sheffield, liverpool
│   └── Recommended UK Nation & Regional Expansion (subject to verified delivery):
│       scotland (edinburgh, glasgow), wales (cardiff), northern-ireland (belfast)
├── /tools (Interactive FM Utilities Hub + 8 interactive tools)
├── /resources (Knowledge Centre Hub + Editorial Articles)
│   ├── /academy (TAFM Academy / Technical Standards)
│   └── /glossary (FM & Statutory Terminology Glossary)
├── /lobby, /suppliers, /careers, /client-portal, /log-a-job, /contact
└── /privacy, /terms (noindex optional or low-priority)
```

---

## 2. Anti-Cannibalisation Rules

1. **Logistics vs Warehousing:** `/sectors/logistics-facilities-management` targets *logistics & distribution hubs* (fleet yards, 24/7 cross-docking, cold-chain M&E), while `/sectors/warehouse-facilities-management` targets *warehouse building maintenance* (high-bay LED, dock levellers, racking-adjacent floor care, roof integrity). Distinct H1s, titles, and primary keywords prevent overlap.
2. **Hard Services Hub vs Specific Engineering:** `/services/hard-services` targets `hard facilities management`; `/services/mechanical-electrical` targets `mechanical and electrical maintenance`; `/services/hvac-contractor` targets `hvac maintenance` & `commercial hvac contractor`.
3. **Compliance Hub vs Service Execution:** `/compliance/[slug]` targets statutory duty-holder obligations & regulations (`ACOP L8`, `BS 7671`, `Regulatory Reform (Fire Safety) Order 2005`), linking upward to the corresponding `/services/[slug]` commercial delivery page and `/tools/compliance-checker`.
4. **Geographic SEO Discipline:** Only publish regional/city pages where TAFM has genuine operational coverage and engineer dispatch capability. Expand cautiously to **Edinburgh, Glasgow, Cardiff, Bristol, and Belfast** (nation-level UK coverage across England, Scotland, Wales, and Northern Ireland) with unique local sector profiles — **never** generate thin doorway pages for hundreds of towns.

---

## 3. Page-Level Architectural Blueprint

Every indexable landing page must enforce:
- **1 Primary Keyword** + **2–4 Supporting Secondary Keywords**
- **Unique `<title>` (50–60 chars)** + **Unique `<meta description>` (140–155 chars)**
- **Self-referencing `<link rel="canonical">`**
- **Single `<h1>`** + logical `<h2>`/`<h3>` hierarchy
- **JSON-LD Schema:** `BreadcrumbList` on all inner pages; `Service` on `/services/*`; `FAQPage` where visible FAQs exist; `Article` on `/resources/*` and `/compliance/*`.
- **Conversion Hooks:** Sticky/section CTA to `/contact` or `/log-a-job`, plus relevant `/tools/*` bridge.

---

## 4. Approval Gate

> **Owner Sign-Off Required Before Phase 05 Code Changes:**  
> 1. Confirm canonical domain preference: **`https://tafm.co.uk`** (apex) vs **`https://www.tafm.co.uk`** (`www`).  
> 2. Confirm whether Scotland (`Edinburgh`/`Glasgow`), Wales (`Cardiff`), and Northern Ireland (`Belfast`) regional coverage pages reflect verified active service delivery.  
> 3. Confirm whether `/client-portal` and `/log-a-job` should remain indexed or be marked `noindex, follow` (if intended strictly for existing clients).
