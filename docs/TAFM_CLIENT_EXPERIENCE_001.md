# TAFM Client Experience & Executive Intelligence (001)

**Document ID:** `TAFM_CLIENT_EXPERIENCE_001`  
**Directive:** Creative Directive 019 — TAFM Client Experience & Executive Intelligence  
**Date:** 2026-12-17  

---

## 1. Executive Client Home Dashboard (`/clients`)

- **Configurable Reporting Period:** Supports `30D` (`Rolling 30 Days`), `90D` (`Current Quarter`), and `YTD` (`Financial Year to Date`), clearly labelling the active period.
- **10 Calculated Executive KPIs (`src/server/clients/executive-intelligence.ts`):**
  1. Portfolio Health (Score + Grade A–D)
  2. Total Properties
  3. Open Work Orders
  4. Critical Incidents (P1)
  5. SLA Performance (%)
  6. Compliance Position (%)
  7. PPM Completion (%)
  8. Outstanding Approvals (count & £ value)
  9. Maintenance Expenditure (£)
  10. Upcoming Renewals
- **Interactive UK Property Map (`PortfolioUkMap.tsx`):** Displays authorised property pins, status indicators, and direct drill-down into Site 360°.

---

## 2. Communications, Reporting & Client Configuration

- **Client Communications (`/clients/communications`, `GET/POST /api/clients/communications`):**
  - Searchable, category-filterable correspondence across `WORK_ORDER`, `SUPPLIER`, `SERVICE_UPDATE`, `APPROVAL_REQUEST`, `COMPLIANCE_NOTICE`, `DOCUMENT`, and `ANNOUNCEMENT`.
  - Backed by `client_communications` table in Supabase (`007_tafm_client_experience.sql`).
- **Executive Reporting Centre (`/clients/reports`, `POST /api/clients/reports/export`):**
  - Supports `DAILY`, `WEEKLY`, `MONTHLY`, and `QUARTERLY` cadences across 7 report types (`ESTATE_PERFORMANCE`, `SLA`, `COMPLIANCE`, `PPM`, `MAINTENANCE_EXPENDITURE`, `SUPPLIER_PERFORMANCE`, `ASSET_CONDITION`).
  - Exports formatted PDF (`buildTafmPdf`) and escaped CSV spreadsheets, enforcing `contracts:view` / `quotes:view` permissions for expenditure reports.
- **Client Configuration (`/clients/settings`, `GET/PATCH /api/clients/settings`):**
  - Allows `CLIENT_ADMIN` / `TAFM_ADMIN` users to configure dashboard period defaults, notification alerts, and executive reporting recipients, with link to `/admin/users` for user access and site visibility.

---

## 3. Verification

- `tests/client-experience.test.ts` (`2/2` passing) + all prior suites (`22/22` total passing), `tsc --noEmit`, and `npm run build`.
