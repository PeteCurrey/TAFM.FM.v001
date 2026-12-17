# TAFM Commercial Management Implementation (001)

**Document ID:** `TAFM_COMMERCIAL_IMPLEMENTATION_001`  
**Directive:** Creative Directive 017 — TAFM Commercial Management  
**Date:** 2026-12-17  

---

## 1. Database Schema (`005_tafm_commercial_management.sql`)

Applied to Supabase PostgreSQL with Row Level Security:
- `contracts` & `contract_site_allocations`: Stores start/end/renewal dates, service schedules, included services, exclusions, pricing structure, annual value, budget, and contract variations.
- `quotes`: Extended with 7-stage workflow (`DRAFT → SUBMITTED → CLIENT_REVIEW → QUERIED → APPROVED / REJECTED → CONVERTED`), labour, material, subcontractor costs, margin, VAT, gross total, and converted PO/WO references.
- `approval_thresholds` & `commercial_approval_logs`: Configurable per-organisation/role approval limits and immutable ledger of who approved/queried/rejected what, when, and under which authority.
- `purchase_orders` & `invoices`: Requisition-to-PO workflow (`REQUISITION → PENDING_APPROVAL → ISSUED → ACCEPTED → DELIVERED → INVOICED → CLOSED`), delivery confirmation, invoice matching, and invoice Net/VAT/Gross tracking. Explicitly notes that no live payment gateway is connected.

---

## 2. Commercial Engine & APIs

- **Engine (`src/server/commercial/commercial-engine.ts`):**
  - `calculateQuoteTotals()`, `validateQuoteTransition()`, `checkApprovalAuthority()`, and `computeFinancialIntelligence()`.
  - All financial intelligence metrics (contract revenue, operating expenditure, reactive vs. PPM costs, supplier spend, cost per site, cost per sq ft, budget variance, outstanding quotes, profitability) are computed strictly from validated source records (`null` for cost/sq ft when GIA is 0; never fabricated).
- **APIs:**
  - `GET /api/commercial/overview` (permission-gated to `contracts:view`)
  - `POST / PATCH /api/commercial/purchase-orders` (requisition, threshold-checked approval, delivery confirmation, invoice match)
  - `POST /api/clients/quotes/[id]/decision` (threshold-checked approval, query, rejection, conversion to PO)

---

## 3. Portal UI & Verification

- **Commercial Hub (`/clients/commercial`):** Tabbed interface for Financial Intelligence, Contracts, Purchase Orders, Invoices, and Approval Authority Ledger.
- **Verification:** `tests/commercial-engine.test.ts` (`4/4` passing), plus all prior suites (`16/16` total passing), `tsc --noEmit`, and `npm run build`.
