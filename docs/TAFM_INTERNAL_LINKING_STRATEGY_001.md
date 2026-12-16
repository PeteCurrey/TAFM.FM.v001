# TAFM — Phase 03: Internal Linking & Hub-and-Spoke Strategy

**Document ID:** `TAFM_INTERNAL_LINKING_STRATEGY_001`  
**Objective:** Eliminate orphan pages, pass authority from informational/tool magnets to commercial service pages, and reinforce topical clusters.

---

## 1. Hub-and-Spoke Flow Model

```
[Knowledge Articles / Compliance Guides / Interactive Tools]  (Link Magnets & Top/Mid Funnel)
                         │
                         ▼ (Contextual Anchor Links)
     [Service Hub & Individual Service Pages (/services/*)]    (Commercial Money Pages)
                         │
                         ├──► [Sector Pages (/sectors/*)]
                         ├──► [Location Hubs (/locations/*)]
                         └──► [/contact & /log-a-job]         (Conversion Endpoints)
```

---

## 2. Mandatory Cross-Linking Rules

1. **Every `/services/[slug]` page** must link to:
   - Its parent hub (`/services/hard-services` or `/services/soft-services`)
   - 2–3 complementary services (e.g., `hvac-contractor` <-> `mechanical-electrical` <-> `building-maintenance`)
   - 1–2 relevant statutory compliance guides (`/compliance/*`)
   - 1 relevant interactive tool (`/tools/ppm-estimator` or `/tools/compliance-checker`)
2. **Every `/sectors/[slug]` page** must link to:
   - 3–4 core services deployed in that sector (using descriptive anchor text, never "Learn more" alone)
   - Relevant compliance guide (e.g., `Healthcare` -> `legionella-water-hygiene`; `Warehousing` -> `fire-risk-assessment`)
3. **Every `/compliance/[slug]` page** must link directly to:
   - The TAFM service that delivers that statutory obligation (`fixed-wire-testing-eicr` -> `/services/mechanical-electrical`; `legionella-water-hygiene` -> `/services/plumbing-gas`)
   - `/tools/compliance-checker` and `/tools/compliance-calendar`
4. **Every `/tools/*` page** must include a subtle "Related TAFM Services" footer strip linking back to the matching commercial service pages and `/contact`.
5. **Breadcrumb Navigation:** Render visible, accessible `<nav aria-label="Breadcrumb">` paired with `BreadcrumbList` JSON-LD on all sub-pages (`/services/*`, `/sectors/*`, `/compliance/*`, `/locations/*`, `/tools/*`).
6. **Anchor Text Policy:** Replace generic `"Learn more ->"` / `"Read guide"` anchors inside body blocks with descriptive UK FM phrases (e.g., `"commercial HVAC maintenance services"`, `"ACOP L8 Legionella compliance guide"`).
