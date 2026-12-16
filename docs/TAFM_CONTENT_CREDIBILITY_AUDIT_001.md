# TAFM — Commercial Content Credibility & Capability Audit

**Document ID:** `TAFM_CONTENT_CREDIBILITY_AUDIT_001`  
**Audit Date:** 16 December 2026  
**Source Audited:** `src/data/tafm-data.ts`, `src/data/tafm-services-data.ts`, `src/data/tafm-service-profiles.ts`, `src/data/tafm-sectors-locations.ts`, `src/data/tafm-navigation.ts`

---

## Classification Key

- **A — Verified Internal Capability:** Confirmed in TAFM's core operational model / verified claims register.
- **B — Verified Supply-Chain Delivery:** Explicitly worded as delivered through pre-qualified/certified specialist contractors or partner networks.
- **C — Requires Owner Confirmation:** Present in site copy; requires formal operational sign-off or proof documentation from the business owner.
- **D — Unsupported / Requires Correction:** Overstated or unsubstantiated if TAFM cannot evidence direct or contracted delivery.

---

## Capability & Accreditation Audit Register

| Claim / Capability | Where Published (`src/data/...`) | Classification | Findings & Governance Note |
| :--- | :--- | :---: | :--- |
| **National Coverage & Regional Mobile Operations** | `tafm-data.ts`, `tafm-navigation.ts` (`National coverage, regional operations`) | **A / C** | Positioned as regional mobile engineering & account teams; owner must confirm active dispatch coverage across all advertised UK regions. |
| **Scotland, Wales & Northern Ireland** | `NationalCoverageSplit.tsx` / map & national UK copy | **C** | **No** dedicated `/locations/scotland`, `/locations/wales`, or `/locations/northern-ireland` pages are live yet (only 6 English cities: London, Manchester, Birmingham, Leeds, Sheffield, Liverpool). Do not publish NI/Scotland/Wales pages without owner confirmation. |
| **Gas Safe** | `tafm-data.ts` (`ACCRED_GAS_SAFE`), `tafm-services-data.ts` | **B** | Correctly phrased as *"Delivered exclusively by Gas Safe registered engineering contractors."* Verify active Gas Safe registration numbers for audit files. |
| **NICEIC** | `tafm-data.ts` (`ACCRED_NICEIC`), `tafm-services-data.ts` | **B** | Phrased as *"Executed by NICEIC approved electrical engineering contractors."* Verify partner/direct NICEIC enrolment. |
| **SafeContractor / SSIP** | `tafm-data.ts` (`ACCRED_SSIP`), `tafm-navigation.ts` | **B / C** | Phrased as *"SSIP and SafeContractor pre-qualified supply chain partners."* Confirm whether TAFM holds direct SSIP/SafeContractor corporate membership or partner-level only. |
| **CHAS** | `tafm-data.ts` (`ACCRED_CHAS`) | **B / C** | Phrased as *"CHAS compliant specialist trade contractors."* Confirm corporate vs supply-chain CHAS status. |
| **BESA & SFG20 Maintenance Schedules** | `tafm-data.ts`, `tafm-services-data.ts`, `tafm-service-profiles.ts` | **C** | Site states schedules are *"aligned with SFG20"* / *"mapped to SFG20 definitions"*. Confirm active BESA/SFG20 licence if citing SFG20 commercially. |
| **F-Gas / REFCOM** | `tafm-data.ts`, `tafm-services-data.ts` (`F-Gas registered engineer`) | **B / C** | Confirm REFCOM company certificate & engineer F-Gas Cat 1 certification. |
| **IRATA Rope Access & BMU** | `tafm-data.ts`, `tafm-service-profiles.ts` (`deploys IRATA-certified rope access technicians`) | **B / C** | Must clarify whether delivered by IRATA-certified supply-chain partners or direct employees, and confirm Level 3 rescue supervision capability. |
| **BS 7121 Contract Lifts & Mobile Crane Hire** | `tafm-service-profiles.ts` (`TAFM manages complete BS 7121 contract lifts`, `mobile-crane-hire`) | **B / C** | Confirm Appointed Person (CPCS) & contract-lift insurance are held directly or via vetted lifting partners. |
| **Healthcare & HTM Compliance** | `tafm-sectors-locations.ts` (`HTM-aligned water hygiene and Legionella sampling`) | **C** | Correctly scoped to *"HTM-aligned water hygiene"* rather than claiming full clinical NHS estates; owner to confirm active healthcare client eligibility. |
| **Drone Inspections (CAA)** | `tafm-services-data.ts`, `tafm-service-profiles.ts` (`/services/drone-services/*`) | **B / C** | Confirm CAA Operational Authorisation / GVC pilot partner credentials and commercial UAV insurance. |
| **Security Services (SIA)** | `tafm-service-profiles.ts` (`coordinate SIA-licensed static guarding`) | **B / C** | Phrased as *"coordinate SIA-licensed..."*; confirm SIA ACS status or approved SIA-licensed subcontractor partner. |
| **Specialist Engineering (HVAC, M&E, Fire, Plumbing)** | `tafm-services-data.ts`, `tafm-service-profiles.ts` | **A / B** | Core commercial offering; ensure TAFM's internal vs partner delivery boundary is accurately represented in tender/about copy. |
