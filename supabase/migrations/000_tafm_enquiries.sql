-- ============================================================================
-- TAFM PUBLIC ENQUIRIES TABLE (000)
-- ============================================================================
-- Ensures tafm_enquiries exists for /api/enquiries and /api/tools/email.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS tafm_enquiries (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name   TEXT NOT NULL,
    company     TEXT NOT NULL,
    email       TEXT NOT NULL,
    phone       TEXT DEFAULT '',
    scope       TEXT NOT NULL,
    sites_count TEXT NOT NULL,
    message     TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE tafm_enquiries ENABLE ROW LEVEL SECURITY;
