# TAFM Route & API Inventory (001)

**Document ID:** `TAFM_API_INVENTORY_001`  
**Directive:** Creative Directive 012  
**Date:** 2026-12-17  

---

## 1. Existing API Endpoints Inventory (9 Routes)

| Endpoint | Method | Auth Required | Validation | Persistence / External Calls | Classification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/auth/login` | `POST` | Public | Checks non-empty `email` & `password` | Sets unsigned `tafm_portal_session` cookie; redirects by role | `DEMONSTRATION` |
| `/api/auth/logout` | `POST` | Public | None | Deletes `tafm_portal_session` cookie; redirects to `/login` | `DEMONSTRATION` |
| `/api/clients/ai-assistant` | `POST` | **None (Gap)** | `zod` (`message`, `portfolioContext`) | Calls `gemini-2.0-flash` if `GEMINI_API_KEY` set; deterministic fallback | `AI_GENERATED` |
| `/api/clients/triage` | `POST` | **None (Gap)** | `zod` (`prompt` min 4 chars) | Deterministic regex triage (`siteId`, `trade`, `priority`) | `AI_GENERATED` |
| `/api/enquiries` | `POST` | Public | `zod` (`enquirySchema`) | Inserts into Supabase `tafm_enquiries` if env configured | `USER_SUBMITTED` |
| `/api/tools/asset-scanner` | `POST` | Public | `zod` (`ScannerRequestSchema`) | Calls Gemini Vision if key set + `matchSfg20Asset()` | `AI_GENERATED` |
| `/api/tools/email` | `POST` | Public | `zod` (`EmailToolSchema`) | Inserts into `tafm_enquiries` + sends via Resend if configured | `USER_SUBMITTED` |
| `/api/tools/market-context` | `GET` | Public | Query params (`tool`, `profile`) | Calls `gemini-2.5-flash` (24h cache) or deterministic fallback | `AI_GENERATED` |
| `/api/tools/pdf` | `POST` | Public | `zod` (`PdfRequestSchema`) | Generates PDF via `pdf-lib` (`buildTafmPdf`) | `PRODUCTION_VERIFIED` |

---

## 2. Existing Application Routes Inventory

### 2.1 Auth & Client Portal Routes (10 Routes)
- `/login` — Three-card role gateway (`Client`, `Supplier`, `Engineer`) + `LoginAuthModal` (redirects if `tafm_portal_session` cookie exists).
- `/clients` — Client Portal Overview (KPIs, AI Estate Brief, Needs Your Attention, Site cards, Active Work Orders).
- `/clients/sites` — Searchable & filterable portfolio site directory.
- `/clients/sites/[id]` — Site 360° Monitoring view (telemetry, site work orders, compliance, assets).
- `/clients/work-orders` — Jobs & SLA tracking with slide-over audit timeline.
- `/clients/compliance` — Statutory Compliance Radar with RAG filters and renewal booking.
- `/clients/assets` — Barcoded SFG20 Asset Register.
- `/clients/quotes` — Remedial Quotes & Approvals (`Approve Works` / `Query Scope`).
- `/clients/log-a-job` — Dual-mode AI Fault Triage & standard work order intake.

### 2.2 Public Marketing, SEO & Tools Routes (41+ Route Patterns)
- Core: `/`, `/about`, `/approach`, `/careers`, `/client-portal`, `/contact`, `/glossary`, `/lobby`, `/log-a-job`, `/privacy`, `/resources`, `/suppliers`, `/terms`.
- Dynamic/Programmatic SEO: `/services`, `/services/[slug]`, `/services/drone-services`, `/services/drone-services/[slug]`, `/sectors`, `/sectors/[slug]`, `/locations`, `/locations/[slug]`, `/compliance`, `/compliance/[slug]`, `/academy`.
- FM Tools Suite (`/tools`): `asset-scanner`, `capex-planner`, `compliance-calendar`, `compliance-checker`, `fm-health-check`, `fm-roi-calculator`, `ppm-estimator`, `ppm-schedule-builder`.

---

## 3. Target Production CAFM API Surface (To Be Built in Directive 013+)

All `/api/clients/*` routes must require `getAuthenticatedTenantContext()` and enforce `organisation_id` + `scoped_site_ids`:

- `GET /api/clients/overview` — Aggregated KPIs, attention queue, and site health summaries from PostgreSQL.
- `GET /api/clients/sites` & `GET /api/clients/sites/[id]` — Tenant-scoped sites, zones, and latest verified telemetry.
- `GET / POST /api/clients/work-orders` & `GET / PATCH /api/clients/work-orders/[id]` — Persistent work order CRUD + `audit_logs` + communication thread.
- `GET /api/clients/compliance` & `POST /api/clients/compliance/[id]/schedule` — Statutory obligations & signed URL certificate downloads.
- `GET /api/clients/assets` — SFG20 asset register & maintenance history.
- `GET / POST /api/clients/quotes/[id]/decision` — Server-validated quote approval/query + PO generation + `audit_logs`.
- `POST /api/clients/documents/upload-url` — Signed Supabase Storage upload URLs scoped to `organisation_id`.
