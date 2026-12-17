# TAFM — Keyword Cluster Map & Page Assignment (002)

**Document ID:** `TAFM_KEYWORD_CLUSTER_MAP_002`  
**Rule:** One distinct primary keyword and search intent per canonical URL to prevent cannibalisation.

---

## 1. Master Cluster-to-URL Mapping

| Cluster | Primary Keyword | Supporting Secondary Keywords | Intent | Target URL | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **National FM Brand/Core** | `facilities management company uk` | `facilities management company`, `facilities management provider` | Commercial | `/` | Existing (Optimise) |
| **Integrated / Total FM** | `integrated facilities management` | `total facilities management`, `integrated fm contract`, `facilities management services` | Commercial | `/services` *(or dedicated `/services/integrated-facilities-management`)* | Existing `/services` (Split or Expand) |
| **Outsourcing & Mobilisation** | `outsourced facilities management` | `outsource building maintenance`, `facilities management outsourcing`, `facilities management contract` | Consideration | `/approach` | Existing (Expand substantially) |
| **Hard FM Hub** | `hard facilities management` | `hard fm services`, `statutory building maintenance` | Commercial | `/services/hard-services` | Existing (Keep & optimise) |
| **M&E Engineering** | `mechanical and electrical maintenance` | `m&e contractors`, `electrical maintenance`, `commercial m&e` | Commercial | `/services/mechanical-electrical` | Existing (Keep & optimise) |
| **HVAC** | `hvac maintenance` | `commercial hvac contractors`, `air conditioning maintenance uk` | Commercial | `/services/hvac-contractor` | Existing (Keep & optimise) |
| **Plumbing & Gas** | `commercial plumbing and gas maintenance` | `plumbing maintenance`, `commercial boiler servicing` | Commercial | `/services/plumbing-gas` | Existing (Keep & optimise) |
| **PPM** | `planned preventative maintenance` | `asset maintenance`, `sfg20 maintenance schedules` | Commercial / Info | `/services/ppm` | Existing (Keep & optimise) |
| **Building Maintenance** | `building maintenance contractors` | `commercial building maintenance`, `reactive maintenance` | Commercial | `/services/building-maintenance` | Existing (Keep & optimise) |
| **Soft FM Hub** | `soft facilities management` | `soft fm services`, `workplace support services` | Commercial | `/services/soft-services` | Existing (Keep & optimise) |
| **Cleaning** | `commercial cleaning contractors` | `commercial cleaning`, `office cleaning uk` | Commercial | `/services/cleaning-services` | Existing (Keep & optimise) |
| **Grounds** | `grounds maintenance contractors` | `commercial landscaping`, `winter gritting uk` | Commercial | `/services/grounds-maintenance` | Existing (Keep & optimise) |
| **Compliance Hub** | `facilities compliance management` | `statutory compliance`, `building compliance services`, `facilities management compliance audits` | Commercial | `/compliance` | Existing (Expand substantially) |
| **Compliance Spokes (x5)** | `fire risk assessments`, `electrical testing`, `emergency lighting testing`, `legionella risk assessment`, `gas safety compliance` | Statutory testing intervals & duty-holder duties | Commercial / Info | `/compliance/[slug]` | Existing (Expand from ~100w to 1,000w+) |
| **Drone Roof Surveys** | `drone roof inspections` | `roof inspections`, `caa drone building survey` | Commercial | `/services/drone-services/roof-inspections` | Existing (Keep & optimise) |
| **Rope Access** | `rope access services` | `working at height contractors`, `bmu maintenance` | Commercial | `/services/working-at-height-rope-access-bmu` | Existing (Keep & optimise) |
| **Multi-Site Estates** | `multi-site facilities management` | `multi-site maintenance contractor`, `national fm contractor` | Commercial | *Proposed New Page* (`/sectors/multi-site-estates` or `/multi-site-facilities-management`) | **Gap (Create New)** |
| **Procurement / Tender** | `facilities management tender` | `facilities management procurement`, `choosing an fm contractor` | Consideration | *Proposed New Guide* (`/resources/facilities-management-tender-guide`) | **Gap (Create New)** |
| **Sectors (x10)** | `[sector] facilities management` | `distribution centre maintenance` (`logistics`), `office facilities management` (`commercial`) | Commercial | `/sectors/[slug]` | Existing (Expand from ~320w to 700w+) |
| **Locations (x6+)** | `facilities management [city]` | `building maintenance [city]` | Local Commercial | `/locations/[slug]` | Existing (Expand from ~73w to 600w+) |

---

## 2. Cannibalisation Risks Identified

1. **`/sectors/logistics-facilities-management` vs `/sectors/warehouse-facilities-management`:** Closely overlapping search intent (`logistics` vs `warehousing`). Keep distinct: target `logistics facilities management` + `distribution centre maintenance` (fleet yards, 24/7 cross-docking) on `logistics`, and `warehouse facilities management` (high-bay lighting, racking, floor/roof care) on `warehouse`.
2. **`/services` vs `/services/hard-services` & `/services/soft-services`:** `/services` currently tries to rank for everything. Position `/services` around `facilities management services` & `integrated facilities management` (or create a dedicated IFM/TFM page).
3. **8 `/tools/*` pages:** Currently thin (`82–225` words) with high overlap to `/services/ppm` and `/compliance`. Keep tools focused on *calculator/checker/estimator* intent (`ppm cost estimator`, `compliance checklist`) and cross-link up to commercial service pages.
