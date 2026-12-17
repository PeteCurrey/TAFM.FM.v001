# TAFM AI Estate Intelligence Implementation (001)

**Document ID:** `TAFM_AI_INTELLIGENCE_001`  
**Directive:** Creative Directive 018 — TAFM AI Estate Intelligence  
**Date:** 2026-12-17  

---

## 1. Architecture & Database (`006_tafm_ai_estate_intelligence.sql`)

- **Server-Side Provider Abstraction (`src/server/ai/provider-client.ts`):**
  - Invokes configured LLM providers (`GEMINI_API_KEY`) strictly server-side with `promptVersion` and `modelVersion` tracking.
  - When no provider key is configured or a model call fails, returns `provider: 'UNAVAILABLE'` and `providerStatus: 'UNAVAILABLE'` — never disguising deterministic summaries as live LLM output.
- **Permission-Aware Tenant RAG (`src/server/ai/tenant-rag.ts`):**
  - `retrieveAuthorisedPortfolioContext(ctx)` queries strictly by `ctx.organisationId` and `ctx.scopedSiteIds`, and redacts commercial/financial fields unless the user holds `contracts:view` or `quotes:view`.
  - Predictive Maintenance (`analyzePredictiveMaintenance`) flags repeated failures, ageing condition (C/D), approaching replacement, and >10% maintenance-to-CapEx spend, explicitly classifying `STATISTICAL_PREDICTION` vs `VERIFIED_FACT`.
- **Logging & Controlled Actions (`ai_interaction_logs`, `ai_draft_actions`):**
  - All Copilot queries are logged with citations, model/prompt versions, and token counts.
  - Controlled AI actions (`POST /api/clients/ai-actions`) require explicit human confirmation before execution.

---

## 2. Copilot, Fault Triage & Compliance Intelligence

- **AI Estate Copilot (`/api/clients/ai-assistant` & `AiCopilotDrawer.tsx`):**
  - Ignores client-supplied context; retrieves authorised records server-side, displays clickable record citations, contextual page suggestions, `UNAVAILABLE` vs live model status badges, and confirmable Draft Action cards.
- **Enhanced Fault Triage (`/api/clients/triage` & `src/server/ai/triage-engine.ts`):**
  - Identifies fault category, trade, priority, contractual SLA target, safety concerns, immediate containment advice, diagnostic questions, and matching assets, while flagging uncertainty (`uncertaintyFlag`) and enforcing `requiresHumanApproval: true`.

---

## 3. Verification

- `tests/ai-intelligence.test.ts` (`4/4` passing) + all prior suites (`20/20` total passing), `tsc --noEmit`, and `npm run build`.
