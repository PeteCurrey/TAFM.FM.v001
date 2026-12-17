# TAFM Statutory Compliance & Assurance Implementation (001)

**Document ID:** `TAFM_COMPLIANCE_IMPLEMENTATION_001`  
**Directive:** Creative Directive 016 — TAFM Compliance & Assurance Engine  
**Date:** 2026-12-17  

---

## 1. Database Schema (`004_tafm_compliance_assurance.sql`)

Applied to Supabase PostgreSQL with Row Level Security:
- `compliance_requirements`: Supports all 16 compliance categories (`EICR`, `GAS_SAFETY`, `FIRE_RISK_ASSESSMENT`, `FIRE_ALARM`, `EMERGENCY_LIGHTING`, `FIRE_EXTINGUISHERS`, `SPRINKLER_SYSTEMS`, `LEGIONELLA_ACOP_L8`, `WATER_HYGIENE`, `F_GAS`, `LOLER`, `ASBESTOS`, `PRESSURE_SYSTEMS`, `HVAC_INSPECTIONS`, `ACCESS_EQUIPMENT`, `CONTRACT_SPECIFIC`). Explicitly models `applicability_status` (`APPLICABLE` / `NOT_APPLICABLE`) and `applicability_rationale` so requirements are never assumed universal across properties.
- `compliance_inspections`: Tracks the 9-stage lifecycle (`REQUIREMENT_CREATED → SCHEDULED → INSPECTION_BOOKED → INSPECTION_COMPLETED → EVIDENCE_SUBMITTED → REVIEWED → COMPLIANT / REMEDIAL_ACTION_REQUIRED → VERIFIED → CLOSED`) and 7-state Radar status.
- `compliance_remedial_actions` & `compliance_audit_events`: Tracks defects, C1/C2/C3/Advisory remedials, linked work orders, and immutable audit history.

---

## 2. Assurance Rules & AI Guardrails

Implemented in `src/server/compliance/compliance-lifecycle.ts`:
- **Evidence Traceability:** Transitioning to `COMPLIANT` or `VERIFIED` is rejected unless `certificateNumber`, `competentPerson`, and `inspectionDate` are recorded.
- **AI Non-Certification Guard:** `POST /api/clients/compliance/interpret` provides advisory metadata extraction and gap spotting only (`canCertifyCompliance: false`). `validateComplianceTransition()` explicitly blocks AI actors from marking records `COMPLIANT`, `VERIFIED`, or `CLOSED`.

---

## 3. Compliance Radar & Reporting

- **Portal Hub (`/clients/compliance`):** 7-state Portfolio Compliance Radar (`Compliant`, `Due Soon`, `Overdue`, `Failed`, `Awaiting Evidence`, `Remedials`, `Not Applicable`), multi-dimensional filters (site, category, supplier, outstanding risk), AI Certificate Check, and downloadable PDF reporting (`POST /api/clients/compliance/report`).
- **Verification:** `tests/compliance-engine.test.ts` (`3/3` passing), `tests/operations-engine.test.ts` (`3/3` passing), `tests/security-isolation.test.ts` (`6/6` passing), plus clean `tsc --noEmit` and `npm run build`.
