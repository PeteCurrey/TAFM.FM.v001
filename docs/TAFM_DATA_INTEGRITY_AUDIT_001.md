# TAFM Data Integrity & Operational Honesty Audit (001)

**Document ID:** `TAFM_DATA_INTEGRITY_AUDIT_001`  
**Directive:** Creative Directive 012  
**Date:** 2026-12-17  

---

## 1. Data Classification Standard

Every data element across the TAFM platform must carry one of six explicit provenance classifications:

| Classification | Definition | Permitted Production Use |
| :--- | :--- | :--- |
| `PRODUCTION_VERIFIED` | Persisted in PostgreSQL, verified by TAFM operations or physical survey | Live client dashboards, statutory reporting, billing |
| `DEMONSTRATION` | Seeded sample portfolio data (`Meridian Commercial Estates Ltd`) | Explicitly badged sandbox/demo mode only; never shown to live tenants |
| `SIMULATED` | Synthetic telemetry or placeholder sensor readings | Never presented as real BMS readings in production |
| `USER_SUBMITTED` | Forms, job logs, or enquiries submitted directly by a user | Tagged with `reported_by_id` and `created_at` |
| `AI_GENERATED` | Outputs from Gemini or deterministic triage/copilot engines | Tagged with `model_used`; requires human/client confirmation for dispatch |
| `THIRD_PARTY_VERIFIED` | Statutory certificates (NICEIC, Gas Safe, F-Gas, LOLER) or live BMS feeds | Stored with external cert ref, issuer, and expiry date |

---

## 2. Complete Inventory of Current Portal & Website Data

| Source / File | Data Held | Storage Mechanism | Current Classification | Production Target |
| :--- | :--- | :--- | :--- | :--- |
| `src/data/tafm-portal-data.ts` (`INITIAL_PORTAL_SITES`) | 6 UK commercial sites + `telemetry` (`avgTempC`, `hvacLoadPct`, `powerDrawKw`, `co2Ppm`) | In-memory TypeScript constants | `DEMONSTRATION` (sites) & `SIMULATED` (telemetry) | `sites` table (`PRODUCTION_VERIFIED`); telemetry via BMS webhook (`THIRD_PARTY_VERIFIED`) or hidden if unconnected |
| `src/data/tafm-portal-data.ts` (`INITIAL_WORK_ORDERS`) | 6 work orders (`TAFM-WO-4808` to `4829`) | In-memory + `localStorage` | `DEMONSTRATION` | `work_orders` table (`USER_SUBMITTED` / `PRODUCTION_VERIFIED`) |
| `src/data/tafm-portal-data.ts` (`INITIAL_COMPLIANCE_ITEMS`) | 7 statutory compliance items & cert refs | In-memory + `localStorage` | `DEMONSTRATION` | `compliance_obligations` + `compliance_certificates` (`THIRD_PARTY_VERIFIED`) |
| `src/data/tafm-portal-data.ts` (`INITIAL_ASSETS`) | 6 barcoded assets (`AST-*`) & SFG20 codes | In-memory TypeScript constants | `DEMONSTRATION` | `assets` table (`PRODUCTION_VERIFIED` via site survey) |
| `src/data/tafm-portal-data.ts` (`INITIAL_QUOTES`) | 3 remedial quotes (`QT-2026-*`) | In-memory + `localStorage` | `DEMONSTRATION` | `quotes` table (`PRODUCTION_VERIFIED`) |
| `src/components/clients/PortalStoreProvider.tsx` | Mutated work orders, quote approvals, compliance bookings | Browser `localStorage` (`tafm_client_portal_state_v1`) | `DEMONSTRATION` / `USER_SUBMITTED` (ephemeral) | Replace with server API mutations to PostgreSQL |
| `src/lib/portal/session.ts` | Demo user & org session | Unsigned HTTP-only cookie (`tafm_portal_session`) | `DEMONSTRATION` | Supabase Auth JWT + `organisation_memberships` |
| `src/app/api/enquiries/route.ts` | Public proposal enquiries | Supabase `tafm_enquiries` (if env configured) | `USER_SUBMITTED` | `PRODUCTION_VERIFIED` (already DB-capable) |
| `src/data/tafm-data.ts`, `tafm-services-data.ts`, `tafm-sector-profiles.ts` | Public marketing copy, UK cities, SFG20 taxonomies | Static TypeScript modules | `PRODUCTION_VERIFIED` (Editorial) | Retain as static CMS/content modules |

---

## 3. AI Model vs. Deterministic Fallback Audit

| Endpoint | Actual LLM Integration | Deterministic Fallback | Honesty & Provenance Assessment |
| :--- | :--- | :--- | :--- |
| `/api/clients/ai-assistant` | Calls Google `gemini-2.0-flash` when `GEMINI_API_KEY` is set; returns `engine: 'gemini'` | `buildDeterministicReply()` keyword router over `portfolioContext`; returns `engine: 'tafm-portfolio-engine'` | **Good:** Returns `engine` field. **Gap:** Currently trusts client-sent `portfolioContext` and does not log to `ai_interactions`. |
| `/api/clients/triage` | **None** (100% deterministic) | `deterministicTriage()` regex classifier for site, trade, priority, and containment | **Gap:** Uses keyword matching only; does not call Gemini when `GEMINI_API_KEY` is available, and defaults unmatched sites to `INITIAL_PORTAL_SITES[0]`. |
| `/api/tools/asset-scanner` | Calls Gemini Vision when `GEMINI_API_KEY` is set | `matchSfg20Asset()` taxonomy matcher | **Good:** Explicitly instructs model never to fabricate serial/model numbers. |
| `/api/tools/market-context` | Calls `gemini-2.5-flash` with 24h in-memory cache | `DETERMINISTIC_CONTEXT` static paragraphs; returns `source: 'DETERMINISTIC'` | **Good:** Transparent `source` field (`GEMINI_2_5_FLASH`, `CACHE_HIT`, `DETERMINISTIC`). |

---

## 4. Operational Honesty Rules for Directive 013+

1. **No Unconnected Telemetry:** If a site has no live BMS integration, display `"BMS Telemetry: Not Connected"` rather than static numbers.
2. **No Fabricated Certificates:** Compliance items must only show `COMPLIANT` when backed by a `compliance_certificates` record with a real `storage_path` and `verified_by`.
3. **Explicit Demo Banner:** While any tenant is in sandbox/demo mode, display a persistent `"DEMONSTRATION ENVIRONMENT — SAMPLE DATA"` indicator in `PortalShell.tsx`.
