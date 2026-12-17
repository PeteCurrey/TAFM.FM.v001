# TAFM FM Operations Engine Implementation (001)

**Document ID:** `TAFM_OPERATIONS_ENGINE_001`  
**Directive:** Creative Directive 015 — TAFM FM Operations Engine  
**Date:** 2026-12-17  

---

## 1. Database Schema (`003_tafm_operations_engine.sql`)

Applied to Supabase PostgreSQL with Row Level Security enabled across all tables:
- `work_orders` extended with full 10-stage lifecycle (`REPORTED → TRIAGED → APPROVED → ASSIGNED → ACCEPTED → IN_PROGRESS → ON_HOLD → COMPLETED → VERIFIED → CLOSED`, plus `CANCELLED` and `reopened_count`), `appointment_at`, `labour_cost_gbp`, `material_cost_gbp`, `completion_notes`, and `client_verified_by_id`.
- `sla_policies` & `work_order_sla_tracking` (response/attendance/resolution targets, `business_hours_only`, `paused_at`, `total_paused_minutes`, `breach_status`).
- `work_order_events` (immutable audit trail of status transitions, assignments, SLA pause/resume, and evidence).
- `work_order_materials` (labour & material line items) and `work_order_evidence` (before/after photos, inspection checklists, customer signatures, offline flag).
- `ppm_schedules` (recurring frequencies, SFG20 task references, seasonal windows, statutory flags, automatic job generation).
- `engineer_profiles` (trades, certifications, region, coordinates, availability, max concurrent jobs).

---

## 2. Core Engines & APIs

- **Work Order Lifecycle (`src/server/operations/work-order-lifecycle.ts`):** Enforces valid state transitions and role-level transition permissions.
- **SLA Engine (`src/server/operations/sla-engine.ts`):** Computes business-hours deadlines (Mon–Fri 08:00–18:00 UTC) and evaluates live countdowns with pause/resume exclusions.
- **Allocation Engine (`src/server/operations/allocation-engine.ts`):** Ranks engineers by availability, active capacity, trade match, required certifications, and regional/geographic proximity.
- **APIs:**
  - `GET /api/operations/control-centre`
  - `PATCH /api/operations/work-orders/[id]`
  - `GET / POST /api/operations/ppm` & `POST /api/operations/ppm/generate`
  - `GET /api/engineer/jobs` & `PATCH /api/engineer/jobs/[id]`

---

## 3. Operational Environments

- **TAFM Operational Control Centre (`/operations`):** Live queues for awaiting allocation, active engineers, critical incidents, SLA risks, overdue PPM, regional workload, and PPM scheduling (List/Calendar/Site views + auto-generation).
- **Mobile-First Engineer Field App (`/engineer`):** Assigned jobs, Google Maps navigation, job acceptance/status updates, inspection checklists, before/after photo capture, labour/materials recording, customer signature canvas, and `localStorage` offline queue with safe synchronisation.

---

## 4. Verification

- `tests/operations-engine.test.ts` (`3/3` passing) + `tests/security-isolation.test.ts` (`6/6` passing).
- TypeScript (`tsc --noEmit`) and production Next.js build (`npm run build`) pass with zero errors.
