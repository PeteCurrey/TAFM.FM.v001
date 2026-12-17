# TAFM Security Architecture & Vulnerability Audit (001)

**Document ID:** `TAFM_SECURITY_AUDIT_001`  
**Directive:** Creative Directive 012  
**Date:** 2026-12-17  
**Overall Assessment:** **NOT PRODUCTION-READY FOR LIVE CLIENT DATA** (Demonstration Auth Only)

---

## 1. Executive Summary

The current `/login` gateway and `/clients/*` portal use a **demonstration cookie-backed session** (`src/lib/portal/session.ts`) that is **not suitable for production deployment**. While public marketing routes and `/api/enquiries` / `/api/tools/*` are safe for public use, the portal authentication layer must be replaced with Supabase Auth (`@supabase/ssr`), server-verified memberships, and PostgreSQL Row Level Security (RLS) before any real client, site, or compliance data is hosted.

---

## 2. Detailed Security Audit Matrix

| Security Domain | Current Implementation | Risk Level | Finding & Required Remediation |
| :--- | :--- | :--- | :--- |
| **1. Authentication & Session** | `encodePortalSession()` in `src/lib/portal/session.ts` base64url-encodes a JSON object into cookie `tafm_portal_session` without cryptographic signature or expiry check. | **CRITICAL** | Any user can craft a base64url JSON cookie to impersonate any `role`, `orgId`, or `email`. **Remediation:** Replace with Supabase Auth (`@supabase/ssr`) signed JWT cookies and server-side `supabase.auth.getUser()` validation. |
| **2. Password Handling** | `/api/auth/login` checks only `if (!email || !password)` and accepts any non-empty password; `LoginAuthModal` includes a 1-click demo fill button. | **CRITICAL** | No credential verification occurs. **Remediation:** Delegate password hashing (bcrypt/Argon2) and verification to Supabase Auth; disable/remove the demo fill button in production builds (`NODE_ENV === 'production'`). |
| **3. Secure Cookie Config** | `httpOnly: true, sameSite: 'lax', path: '/'` in `src/app/api/auth/login/route.ts`. `secure` flag is not explicitly set. | **HIGH** | Missing `secure: process.env.NODE_ENV === 'production'` allows cookie transmission over plain HTTP if misconfigured. **Remediation:** Enforce `httpOnly: true`, `secure: true` in production, `sameSite: 'lax'`. |
| **4. API Authorisation** | `/api/clients/ai-assistant` and `/api/clients/triage` do **not** call `getPortalSession()`. | **HIGH** | Unauthenticated callers can invoke AI endpoints directly, consuming `GEMINI_API_KEY` quota. **Remediation:** Require authenticated session + active `organisation_memberships` check on every `/api/clients/*` route, plus rate limiting. |
| **5. Tenant-Level Isolation** | `clients/layout.tsx` checks `if (!session)` but does not enforce `session.role === 'CLIENT'` or query DB by `organisation_id`. | **HIGH** | A `SUPPLIER` or `ENGINEER` session cookie could access `/clients` if navigated directly. **Remediation:** Enforce role + `organisation_memberships` check in middleware and `clients/layout.tsx`. |
| **6. Supabase RLS** | Only `tafm_enquiries` is referenced via `SUPABASE_SERVICE_ROLE_KEY` in `/api/enquiries` and `/api/tools/email`. No CAFM tables or RLS policies exist yet. | **HIGH** | Service role key bypasses RLS. **Remediation:** User-facing `/clients/*` queries must use user-scoped Supabase client (`@supabase/ssr` with anon key + user JWT) with strict RLS policies on all 23 CAFM tables. |
| **7. File & Document Access** | No persistent document upload/download endpoints exist in `/clients/*` yet. (`/api/tools/asset-scanner` processes base64 in-memory.) | **MEDIUM** | When Certificate Vault & Job Photos are added, store in private Supabase Storage buckets scoped by `organisation_id/` prefix and serve only via short-lived signed URLs (60–300s). |
| **8. Audit Logging** | Work order timeline is stored in browser `localStorage` only (`PortalStoreProvider.tsx`). | **MEDIUM** | Client-side state can be cleared or forged. **Remediation:** Write immutable server-side `audit_logs` on every login, quote approval, work order creation, and compliance verification. |
| **9. AI Data Boundaries** | `/api/clients/ai-assistant` trusts `portfolioContext` sent in the POST body from the browser. | **HIGH** | A malicious user could inject arbitrary `portfolioContext` (prompt injection) or query without owning the org. **Remediation:** Fetch `portfolioContext` **server-side** using the authenticated `organisation_id`, never from the client request body. |
| **10. Secret Management** | `.env.example` lists `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `RESEND_API_KEY`. No `.env*` secrets committed. | **LOW (Good)** | Keep all secrets server-side only (no `NEXT_PUBLIC_` prefix on keys). Ensure `SUPABASE_SERVICE_ROLE_KEY` is restricted to background/intake routes and never exposed to client bundles. |

---

## 3. Immediate Pre-Production Blockers

Before onboarding any live client organisation onto `/clients`:
1. Replace `tafm_portal_session` with Supabase Auth (`@supabase/ssr`).
2. Add session + role + rate-limit guards to `/api/clients/ai-assistant` and `/api/clients/triage`.
3. Move `portfolioContext` assembly for AI Copilot strictly to the server.
4. Deploy the PostgreSQL schema and RLS policies defined in `TAFM_DATABASE_SCHEMA_001.md`.
