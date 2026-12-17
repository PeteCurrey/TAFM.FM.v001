# TAFM Production Go-Live Checklist (001)

**Document ID:** `TAFM_GO_LIVE_CHECKLIST_001`  
**Directive:** Creative Directive 021  
**Date:** 2026-12-17  

---

## Pre-Launch Infrastructure & Configuration Checklist

- [x] **Database Migrations (`000`–`008`) Applied:** All 37 tables and RLS policies live on Supabase (`db.kzovhgllqijjncqvzcph.supabase.co`).
- [x] **Session Signing Secret (`TAFM_AUTH_SECRET`):** 32-byte cryptographic secret generated and verified.
- [x] **Automated Test Suites:** `28/28` tests passing across 8 suites (`security-isolation`, `operations-engine`, `compliance-engine`, `commercial-engine`, `ai-intelligence`, `client-experience`, `supplier-engineer`, `e2e-lifecycle`).
- [x] **TypeScript & Production Build:** `npx tsc --noEmit` and `npm run build` passing with zero errors.
- [ ] **Set `GEMINI_API_KEY` in Production Env:** Required to enable live LLM responses in Copilot and Fault Triage.
- [ ] **Set `RESEND_API_KEY` in Production Env:** Required to send transactional emails, invitations, and tool reports.
- [ ] **Provision Initial `TAFM_ADMIN` User:** Create first admin in Supabase Auth + `user_profiles` + `organisation_memberships`.
- [ ] **Verify Domain, SSL & Supabase Backups:** Confirm `tafm.co.uk` HTTPS certificate in Vercel and enable daily automated backups / PITR in Supabase.
- [ ] **Configure Error Monitoring:** Connect Vercel Log Drains or Sentry for production runtime alerting.
