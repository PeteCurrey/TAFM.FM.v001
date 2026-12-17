# TAFM Multi-Tenant Authentication & Security Implementation (001)

**Document ID:** `TAFM_AUTH_SECURITY_IMPLEMENTATION_001`  
**Directive:** Creative Directive 013 — Multi-Tenant Authentication & Security  
**Date:** 2026-12-17  

---

## 1. Overview

This document records the production-grade authentication, role-based access control (RBAC), multi-organisation isolation, and security monitoring implementation for the TAFM platform.

---

## 2. Authentication & Session Architecture

- **Supabase Auth + Signed Session Verification (`src/lib/portal/session.ts`, `src/server/security/session-tokens.ts`):**
  - Production logins via `/api/auth/login` authenticate email/password against Supabase Auth (`signInWithPassword`), require `email_confirmed_at`, verify `user_profiles.is_active`, and resolve `organisation_memberships`.
  - If Supabase Auth environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) are not configured, production credential logins **fail closed** (`?error=auth_not_configured`) rather than accepting arbitrary passwords.
  - Session cookies (`tafm_portal_session`, `tafm_sb_access`) are `httpOnly`, `sameSite: 'lax'`, `secure` in production, and cryptographically signed with HMAC-SHA256 (`TAFM_AUTH_SECRET`) using `crypto.timingSafeEqual`.
- **Global Logout & Revocation (`/api/auth/logout`):**
  - Supports `?scope=global`, incrementing `token_version` and invoking `supabase.auth.admin.signOut(userId, 'global')` so all existing sessions for that user are immediately rejected.
- **Password Reset & Invitation Onboarding:**
  - `/forgot-password` + `POST /api/auth/reset-password` (rate-limited, generic response to prevent user enumeration).
  - `POST /api/auth/accept-invite` validates SHA-256 `token_hash` in `user_invitations`, expiry, and non-revoked status before creating the user and `organisation_memberships`.
- **Isolated Demonstration Environment:**
  - The `/login` three-card gateway (**Client**, **Supplier**, **Engineer**) is preserved.
  - Clicking **Launch Isolated Demo** submits `mode=demo`, issuing a strictly isolated `isDemo: true` session (`demo-org-*`) that renders a persistent `DEMONSTRATION ENVIRONMENT` banner in `PortalShell.tsx` and is blocked (`403 Forbidden`) from administrative and private document endpoints (`disallowDemo: true`).

---

## 3. Database-Level Tenant Isolation (PostgreSQL RLS)

Implemented in `supabase/migrations/001_tafm_multi_tenant_auth_rls.sql`:
- **23-table / core schema** with `ENABLE ROW LEVEL SECURITY` on `organisations`, `user_profiles`, `organisation_memberships`, `user_invitations`, `contracts`, `sites`, `buildings`, `assets`, `work_orders`, `compliance_records`, `quotes`, `invoices`, `documents`, `reports`, `audit_logs`, and `security_events`.
- **Helper Functions:** `auth_is_tafm_admin()`, `auth_has_org_access(org_id)`, `auth_has_site_access(org_id, site_id)`.
- **Private Document Storage:** `tafm-documents` bucket (`public = false`) with RLS folder-prefix policy and short-lived (120s) signed URLs served via `/api/clients/documents/[id]/signed-url`.

---

## 4. Granular RBAC & API Protection

Implemented in `src/server/security/rbac.ts`:
- Roles: `TAFM_ADMIN`, `CLIENT_ADMIN`, `CLIENT_USER`, `SUPPLIER_ADMIN`, `ENGINEER`.
- All `/api/clients/*` and `/api/admin/*` endpoints enforce `requireApiAuth(permission)`:
  - `/api/clients/ai-assistant` (`ai:use`, rate-limited 30/min)
  - `/api/clients/triage` (`jobs:create`, rate-limited 20/min)
  - `/api/clients/documents/[id]/signed-url` (`documents:view`, `disallowDemo: true`, org-scoped)
  - `/api/admin/users` (`users:manage_org` / `users:manage_global`, `disallowDemo: true`)
- User Administration dashboard at `/admin/users` displays active scope, RLS status, and recent security events (`src/server/security/audit-log.ts`).

---

## 5. Automated Security Verification

Test suite: `tests/security-isolation.test.ts` (`node --test tests/security-isolation.test.ts`) — 6/6 tests passing:
1. Client cross-organisation and site-scoped record isolation.
2. Engineer isolation to explicitly assigned work orders.
3. Supplier isolation to explicitly assigned supplier work orders.
4. Unauthorised role/permission rejection, CSRF origin check (`verifySameOrigin`), and rate limiting (`checkRateLimit`).
5. Rejection of expired, tampered, suspended, and globally revoked session tokens.
6. Document access isolation across organisations, site scopes, and supplier assignments.
