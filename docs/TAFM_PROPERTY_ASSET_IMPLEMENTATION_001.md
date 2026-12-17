# TAFM Property, Estate & Asset Intelligence Implementation (001)

**Document ID:** `TAFM_PROPERTY_ASSET_IMPLEMENTATION_001`  
**Directive:** Creative Directive 014  
**Date:** 2026-12-17  

---

## 1. Summary of Implementation

Directive 014 delivers the Property Portfolio, Site 360°, Relational Asset Intelligence, Asset Lifecycle, and Building Intelligence capabilities inside `/clients/*`, building on the multi-tenant security and schema architecture from Directives 012–013.

---

## 2. Database & Domain Schema

- **Migration `supabase/migrations/002_tafm_property_asset_intelligence.sql`:**
  - Extends `sites` with `building_type` (all 9 required property classifications), `latitude`, `longitude`, `floor_area_sq_ft`, `floors_count`, `occupancy_count`, `operating_hours`, `access_arrangements`, `responsible_contacts`, and `contract_ref`.
  - Adds `site_zones` (floors, zones, plant rooms, floor-plan coordinates).
  - Extends `assets` with `qr_code`, `installation_date`, `warranty_expiry`, `expected_lifecycle_years`, `criticality`, `lifecycle_stage` (8-stage lifecycle), `replacement_cost_gbp`, `annual_maintenance_spend_gbp`, and `maintenance_requirements`.
  - Adds `asset_service_history` and `building_telemetry_streams` (enforcing `CONNECTED`, `SIMULATED`, `STALE`, or `UNAVAILABLE` provenance) with PostgreSQL RLS policies.

---

## 3. Portal Modules & Features

1. **Property Portfolio Directory (`/clients/sites`):**
   - Supports all 9 building categories (`Commercial Office`, `Retail Premises`, `Industrial Facility`, `Warehouse & Distribution`, `Education Facility`, `Healthcare Property`, `Hospitality`, `Residential Block`, `Mixed-Use Development`).
   - Includes search, building category filter, health status filter, **UK Geographical Portfolio Map** (`src/components/clients/PortfolioUkMap.tsx`), and an architectural List / Schedule Table toggle.
2. **Site 360° Environment (`/clients/sites/[id]`):**
   - 13 structured sections: Overview, Building Info, Floors & Zones (interactive schematic), Plant Rooms, Asset Register, Maintenance History, Open Work Orders, PPM Schedule, Compliance, Documents, Site Contacts, Financials, and Operational Intelligence.
   - Transparent **Building Health Assessment** (`src/lib/portal/health-scoring.ts`) scoring Statutory Compliance (40%), Reactive Backlog (25%), Asset Condition & Criticality (25%), and Telemetry Coverage (10%).
   - Honest telemetry stream labelling (`CONNECTED`, `SIMULATED`, `STALE`, `UNAVAILABLE`) — never fabricating live BMS connections.
3. **Asset Intelligence & Lifecycle (`/clients/assets` & `/clients/assets/[id]`):**
   - Relational register covering 10 plant categories (`HVAC`, `Boilers`, `Chillers`, `Pumps`, `Electrical Distribution`, `Emergency Lighting`, `Fire Systems`, `Lifts`, `Water Systems`, `Access Control`).
   - Asset detail page with an **8-stage Asset Lifecycle Pipeline** (`Installation → Commissioning → Operation → Maintenance → Inspection → Repair → Replacement → Decommissioning`), remaining useful life, CapEx vs maintenance spend ratio, SFG20 requirements, associated certificates, and service history.
