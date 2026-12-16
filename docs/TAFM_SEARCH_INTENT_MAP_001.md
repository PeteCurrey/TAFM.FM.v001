# TAFM — Phase 02: Topic Clusters & Search Intent Map

**Document ID:** `TAFM_SEARCH_INTENT_MAP_001`  
**Principle:** One primary search intent and one canonical target URL per cluster to prevent keyword cannibalisation.

---

## 1. Topic Clusters & Intent Architecture

| Cluster | Primary Intent | Hub URL | Supporting Spokes (Service / Guide / Tool) |
| :--- | :--- | :--- | :--- |
| **1. National & Total FM** | Commercial (Procurement) | `/` & `/services/integrated-facilities-management` | `/approach`, `/about`, `/locations` |
| **2. Hard FM & Engineering** | Commercial (Technical) | `/services/hard-fm-engineering` | `/services/mechanical-electrical`, `/services/hvac-air-conditioning`, `/services/electrical-eicr-compliance`, `/services/plumbing-water-hygiene`, `/services/planned-preventative-maintenance`, `/services/building-fabric-maintenance` |
| **3. Soft FM & Workplace** | Commercial (Operational) | `/services/soft-fm-workplace` | `/services/commercial-cleaning`, `/services/grounds-maintenance`, `/services/waste-recycling`, `/services/security-access-control` |
| **4. Statutory Compliance** | Commercial / Risk Mitigation | `/compliance` | `/compliance/fire-safety-compliance`, `/compliance/legionella-acop-l8`, `/compliance/building-safety-act`, `/compliance/health-safety-hsg`, `/tools/compliance-checker`, `/tools/compliance-calendar` |
| **5. Drone & Specialist Surveys** | Commercial (Niche) | `/services/drone-services` | 8 `/services/drone-services/[slug]` pages |
| **6. Sector Solutions** | Commercial (Vertical) | `/sectors` | 10+ `/sectors/[slug]` pages |
| **7. Interactive FM Utilities** | Mid-Funnel Consideration / Link Magnet | `/tools` | `/tools/ppm-estimator`, `/tools/ppm-schedule-builder`, `/tools/asset-scanner`, `/tools/compliance-checker`, `/tools/compliance-calendar`, `/tools/fm-health-check`, `/tools/fm-roi-calculator`, `/tools/capex-planner` |
| **8. Knowledge Centre** | Top/Mid-Funnel Informational | `/resources` | `/resources/[slug]` editorial articles, `/glossary`, `/academy` |

---

## 2. Service Page vs Educational Article Split

- **Service Pages (`/services/*`):** Target transactional/commercial queries (`hvac maintenance`, `mechanical and electrical maintenance`, `planned preventative maintenance`). Focus on scope, SLAs, accreditations, sectors served, FAQs, and enquiry CTAs.
- **Compliance & Knowledge Centre (`/compliance/*`, `/resources/*`):** Target informational and pre-tender research queries (`what is sfg20`, `acop l8 legionella responsibilities`, `how to tender outsourced facilities management uk`). Funnel readers internally to the matching service page and interactive tool.
- **Interactive Tools (`/tools/*`):** Capture solution-aware buyers comparing costs, schedules, and compliance gaps; convert via branded PDF/email report + optional consultation CTA.
