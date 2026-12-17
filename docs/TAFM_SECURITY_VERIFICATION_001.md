# TAFM Security Verification Report (001)

**Document ID:** `TAFM_SECURITY_VERIFICATION_001`  
**Directive:** Creative Directive 021  
**Date:** 2026-12-17  

---

## 1. Security Controls Verified

- **Authentication & Session Integrity:**
  - `tafm_portal_session` is signed with HMAC-SHA256 (`TAFM_AUTH_SECRET`, 32-byte hex configured in `.env.local`) and verified with `crypto.timingSafeEqual`.
  - Production credential login delegates password verification to Supabase Auth (`signInWithPassword`), checks `email_confirmed_at`, checks `user_profiles.is_active`, and fails closed if Supabase Auth is unconfigured.
  - Global logout (`/api/auth/logout?scope=global`) increments `token_version` and invokes `supabase.auth.admin.signOut(userId, 'global')`.
- **Multi-Tenant & Role Isolation:**
  - All 37 Supabase tables created via migrations `000`–`008` have `ENABLE ROW LEVEL SECURITY` with `auth_has_org_access()` and `auth_has_site_access()`.
  - `CLIENT_*` cannot read another client's records or unscoped sites; `ENGINEER` cannot access unassigned jobs or unverified/expired qualifications; `SUPPLIER_ADMIN` cannot view another supplier's work orders or unapproved/uninsured assignments.
- **API, CSRF, Rate Limiting & AI Boundaries:**
  - Every `/api/clients/*`, `/api/operations/*`, `/api/commercial/*`, `/api/supplier-portal/*`, `/api/engineer/*`, and `/api/admin/*` route enforces `requireApiAuth()`.
  - `/api/clients/ai-assistant` assembles authorised context strictly server-side; AI is blocked from certifying compliance or overriding Safe Systems of Work.
  - `verifySameOrigin()` protects `/api/auth/login` against cross-origin form submission, and `checkRateLimit()` throttles login, password reset, and AI endpoints.
  - `SUPABASE_SERVICE_ROLE_KEY` and `TAFM_AUTH_SECRET` are strictly server-side (no `NEXT_PUBLIC_` exposure).
