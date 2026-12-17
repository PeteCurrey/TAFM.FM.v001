# TAFM Platform Development Roadmap (001)

**Document ID:** `TAFM_DEVELOPMENT_ROADMAP_001`  
**Directive:** Creative Directive 012  
**Date:** 2026-12-17  

---

## 1. Outstanding Architectural Decisions (Require Sign-Off Before Directive 013)

1. **Supabase Project & Auth Mode:** Confirm whether TAFM will share the existing Supabase project (extending `tafm_enquiries`) or provision a dedicated production Supabase instance with email/password + Magic Link + optional Microsoft Entra ID SSO for enterprise clients.
2. **Demo vs. Live Tenant Separation:** Decide whether `/login` should keep a dedicated `demo@tafm.co.uk` sandbox tenant (with a visible `DEMONSTRATION` banner) or restrict `/login` strictly to provisioned accounts in production.
3. **BMS Telemetry Integration:** Confirm target BMS/IoT data source (e.g., Trend/Niagara/Schneider webhook vs. manual periodic readings) so `Site 360°` displays only verified live data or `"Not Connected"`.
4. **Supplier & Engineer Portals Priority:** Confirm whether Directive 013 focuses solely on hardening the **Client Portal** (`/clients/*`) with PostgreSQL + Supabase Auth, or also scaffolds `/suppliers/*` and `/engineer/*` workspaces.
5. **AI Provider Policy:** Confirm `GEMINI_API_KEY` as the primary production LLM for Copilot & Fault Triage (with `ai_interactions` audit logging and per-org monthly token caps).

---

## 2. Recommended Implementation Sequence

### Phase 1 — Security & Database Foundation (Directive 013)
1. Provision Supabase PostgreSQL schema (`TAFM_DATABASE_SCHEMA_001.md`) via versioned SQL migrations.
2. Enable Row Level Security (RLS) on all 23 tables and create private `tafm-documents` storage bucket.
3. Install `@supabase/ssr` and replace `src/lib/portal/session.ts` + `/api/auth/login` with real Supabase Auth + `organisation_memberships` role resolution.
4. Add auth + rate-limit middleware for `/clients/*` and `/api/clients/*`.

### Phase 2 — Single Source of Truth Migration (Directive 014)
1. Build server-side CAFM repository layer (`src/server/cafm/*`).
2. Implement persistent `/api/clients/*` endpoints (`sites`, `work-orders`, `compliance`, `assets`, `quotes`).
3. Refactor `PortalStoreProvider.tsx` and `/clients/*` pages to consume live APIs instead of `tafm-portal-data.ts` and `localStorage`.
4. Move AI Copilot `portfolioContext` assembly to the server and persist `ai_interactions` + `audit_logs`.

### Phase 3 — Operational Workflows & Document Vault (Directive 015)
1. Build Certificate & Evidence Vault using signed Supabase Storage URLs.
2. Add Purchase Orders & Invoices views (`/clients/invoices`) and email notifications via Resend.
3. Upgrade `/api/clients/triage` to use Gemini structured JSON output with deterministic fallback.

### Phase 4 — Supplier & Engineer Portals + Live Telemetry (Directive 016)
1. Activate Supplier Portal (`/supplier-portal`) and Field Engineer workflow (`/engineer`) behind the existing `/login` three-card gateway.
2. Connect live BMS/IoT ingestion pipeline for `Site 360°`.
