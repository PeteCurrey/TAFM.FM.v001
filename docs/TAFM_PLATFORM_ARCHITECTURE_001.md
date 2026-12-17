# TAFM Platform Architecture & System Design (001)

**Document ID:** `TAFM_PLATFORM_ARCHITECTURE_001`  
**Directive:** Creative Directive 012 — Platform Architecture & Integrity Audit  
**Date:** 2026-12-17  
**Status:** Audit Baseline & Target Production Architecture  

---

## 1. Executive Summary

The TAFM web platform (`tafm-website`, Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4) currently operates in two distinct modes:

1. **Public Marketing, SEO & FM Tools Platform (Production-Ready Static/Server Hybrid):**  
   Covers `/`, `/services/*`, `/sectors/*`, `/locations/*`, `/compliance/*`, `/tools/*` (8 interactive FM calculators and Asset Scanner), `/lobby`, `/log-a-job`, and `/contact`. Submissions optionally persist to a single Supabase table (`tafm_enquiries`) and dispatch emails via Resend.
2. **Authentication Gateway & Client CAFM Portal (Demonstration / Prototype Tier):**  
   Covers `/login` (three-card role gateway: Client, Supplier, Engineer) and `/clients/*` (Overview, Sites & 360° Monitoring, Work Orders, Compliance Radar, Asset Register, Quotes, AI Fault Triage, and AI Estate Copilot). Currently backed by an unsigned base64url demo cookie (`tafm_portal_session`), static seed data (`src/data/tafm-portal-data.ts`), and browser `localStorage` (`tafm_client_portal_state_v1`).

This document defines the target **multi-organisation, database-backed production architecture** required to transition the Client Portal (and future Supplier/Engineer portals) into a national-scale UK CAFM platform without disrupting the existing public website.

---

## 2. Current vs. Target Architecture

### 2.1 System Architecture Diagram

```mermaid
flowchart TB
    subgraph ClientTier["Browser / Client Tier (Next.js 15 + React 19)"]
        PUB["Public Marketing & FM Tools\n(/, /services, /tools/*, /contact)"]
        AUTH_UI["3-Card Login Gateway\n(/login + LoginAuthModal)"]
        PORTAL_UI["Client Portal Workspace\n(/clients/* + AiCopilotDrawer)"]
    end

    subgraph EdgeAuth["Next.js Middleware & Server Auth"]
        MW["Session & Role Guard\n(Supabase Auth SSR / JWT)"]
        TENANT_CTX["Tenant Scope Resolver\n(organisation_id, site_ids, role)"]
    end

    subgraph AppAPI["Next.js Route Handlers (/api/*)"]
        API_PUB["Public APIs\n(/api/enquiries, /api/tools/*)"]
        API_AUTH["Auth APIs\n(/api/auth/login, /logout)"]
        API_CAFM["CAFM Domain APIs (Target)\n(/api/clients/sites, work-orders, compliance, assets, quotes)"]
        API_AI["AI Services\n(/api/clients/ai-assistant, /api/clients/triage)"]
    end

    subgraph DataTier["Supabase PostgreSQL + Storage (RLS Enforced)"]
        DB_CORE["Core Tenancy & Identity\n(organisations, users, memberships, contracts)"]
        DB_ESTATE["Estate & Assets\n(portfolios, sites, zones, assets, maintenance_plans)"]
        DB_OPS["Operations & Governance\n(work_orders, compliance_obligations, certificates, quotes, invoices)"]
        DB_AUDIT["Audit & AI Ledger\n(audit_logs, ai_interactions, documents)"]
        STORAGE["Supabase Storage\n(Certificates, Job Photos, Drone Surveys)"]
    end

    subgraph External["External Integrations"]
        GEMINI["Google Gemini API\n(GEMINI_API_KEY)"]
        RESEND["Resend Email API\n(RESEND_API_KEY)"]
        BMS["Future: BMS / IoT Telemetry & Finance (Xero)"]
    end

    PUB --> API_PUB
    AUTH_UI --> API_AUTH
    PORTAL_UI --> MW
    MW --> TENANT_CTX
    TENANT_CTX --> API_CAFM
    TENANT_CTX --> API_AI

    API_PUB --> DB_CORE
    API_PUB --> RESEND
    API_AUTH --> MW
    API_CAFM --> DB_CORE
    API_CAFM --> DB_ESTATE
    API_CAFM --> DB_OPS
    API_CAFM --> DB_AUDIT
    API_CAFM --> STORAGE

    API_AI --> GEMINI
    API_AI --> DB_AUDIT
    API_AI -. "Tenant-scoped read" .-> DB_OPS
    BMS -. "Signed webhook / ingestion" .-> DB_ESTATE
```

---

## 3. Single Source of Truth Architecture

### 3.1 Assessment of Current State (`tafm-portal-data.ts` & `PortalStoreProvider.tsx`)

| Component | Current Role | Limitation | Target Production State |
| :--- | :--- | :--- | :--- |
| `src/data/tafm-portal-data.ts` | Hardcoded arrays (`INITIAL_PORTAL_SITES`, `INITIAL_WORK_ORDERS`, `INITIAL_COMPLIANCE_ITEMS`, `INITIAL_ASSETS`, `INITIAL_QUOTES`) | Single-tenant (`Meridian Commercial Estates Ltd`), static, no database persistence | Retained **only** as typed schema reference / optional sandbox seed script; never imported by production portal pages |
| `src/components/clients/PortalStoreProvider.tsx` | React Context + `localStorage` (`tafm_client_portal_state_v1`) | State is browser-local only; lost on device switch; no server validation or multi-user sync | Thin client query/mutation cache (SWR/React Query or Server Actions) backed by `/api/clients/*` and PostgreSQL |
| `src/lib/portal/session.ts` | Unsigned base64url JSON cookie (`tafm_portal_session`) | Anyone can forge cookie payload; no password verification | Replaced with Supabase Auth (`@supabase/ssr`) HTTP-only signed JWT + `organisation_memberships` lookup |

### 3.2 Target Data Flow Principles

1. **Server-Derived Tenant Context:** Every `/clients/*` Server Component and `/api/clients/*` Route Handler resolves the authenticated `user_id`, active `organisation_id`, `role`, and allowed `site_ids` on the server—never from client-supplied headers or request body `orgId`.
2. **Unified Domain Queries:** Overview, Sites 360°, Work Orders, Compliance Radar, Asset Register, and Quotes all read from the same PostgreSQL tables via shared server-side domain repositories (`src/server/cafm/*`).
3. **Immutable Audit Trail:** Every state transition (work order dispatch, quote approval, certificate upload, AI triage) writes an append-only row to `audit_logs` with `actor_id`, `origin_type`, and `created_at`.

---

## 4. Missing Functionality Required for Production Deployment

1. **Real Authentication & RBAC:** Supabase Auth with password hashing, MFA/SSO readiness, password reset (`/forgot-password`, `/reset-password`), and role-gated routing for `CLIENT`, `SUPPLIER`, `ENGINEER`, and `ADMIN`.
2. **Persistent CAFM Backend:** PostgreSQL schema, migrations, and Row Level Security (RLS) policies in Supabase.
3. **Document & Certificate Vault:** Signed URL uploads/downloads in Supabase Storage for EICR, Gas Safe CP15, ACOP L8, F-Gas, LOLER, and job completion photos.
4. **Supplier & Engineer Portals:** Functional workspaces for the Supplier and Engineer cards on `/login` (currently redirecting to `/suppliers` and `/approach`).
5. **Financial & Commercial Workflow:** Purchase Orders (`purchase_orders`), Invoices (`invoices`), and client-scoped budget/CapEx tracking.
6. **Live BMS/Telemetry Ingestion:** Authenticated webhook/polling pipeline replacing static `telemetry` numbers on `PortalSite`.
7. **Rate Limiting & Observability:** Per-user/IP rate limiting on `/api/auth/login` and `/api/clients/ai-*`, plus structured error/audit logging.
