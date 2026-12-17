# TAFM Supplier & Engineer Ecosystem Implementation (001)

**Document ID:** `TAFM_SUPPLIER_ENGINEER_IMPLEMENTATION_001`  
**Directive:** Creative Directive 020 — TAFM Supplier & Engineer Ecosystem  
**Date:** 2026-12-17  

---

## 1. Preserved Login Gateway & Routing

- `/login` preserves the three-card gateway (**Client**, **Supplier**, **Engineer**).
- `CLIENT` routes to `/clients`, `SUPPLIER` routes to `/supplier-portal` (preserving `/suppliers` as the public Partner Network page), and `ENGINEER` routes to `/engineer`.

---

## 2. Database Schema (`008_tafm_supplier_engineer_ecosystem.sql`)

Applied to Supabase PostgreSQL with Row Level Security:
- `supplier_profiles`: Tracks `onboarding_status` (`PENDING_VERIFICATION`, `APPROVED`, `SUSPENDED`), primary trades, geographic coverage, accreditations, and insurance verification/expiry.
- `supplier_operatives`: Manages supplier employees/engineers, trade specialisms, and availability.
- `engineer_qualifications`: Tracks engineer-specific competencies, certificate numbers, `expires_at`, and `verified` status.
- `ecosystem_communications`: Role-scoped messaging (`ALL_PARTIES`, `TAFM_SUPPLIER`, `TAFM_ENGINEER`, `CLIENT_TAFM`).

---

## 3. Supplier Portal, Engineer Field App & Qualification Gating

- **Supplier Portal (`/supplier-portal`, `GET/POST /api/supplier-portal/overview`):**
  - Strictly scoped to `SUPPLIER_ADMIN` (or `TAFM_ADMIN`) and `assigned_supplier_id`.
  - Covers Overview, Work Orders, Contracts/POs/Invoices, Insurance & Compliance, Supplier Administration (operatives & profile), and Communications.
- **Engineer Workspace (`/engineer`, `POST /api/engineer/intelligence`):**
  - Mobile-first job execution with **Engineer Field Intelligence** (fault summary, required documentation, procedure steps, draft completion notes, and missing-evidence check) with explicit advisory notice that AI never replaces qualifications or Safe Systems of Work.
- **Qualification & Compliance Gates (`src/server/operations/qualification-gate.ts`):**
  - Blocks allocation of unverified, missing, or expired engineer qualifications and unapproved/uninsured suppliers.

---

## 4. Verification

- `tests/supplier-engineer.test.ts` (`3/3` passing) + all prior suites (`25/25` total passing), `tsc --noEmit`, and `npm run build`.
