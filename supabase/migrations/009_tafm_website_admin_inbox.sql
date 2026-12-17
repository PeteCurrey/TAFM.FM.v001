-- ============================================================================
-- TAFM WEBSITE ADMIN DASHBOARD & LEAD INBOX MIGRATION (009)
-- ============================================================================
-- Extends tafm_enquiries with inbox triage fields (source, status, is_read,
-- admin_notes) and adds website_settings for standalone website management.
-- ============================================================================

ALTER TABLE tafm_enquiries
    ADD COLUMN IF NOT EXISTS source       TEXT NOT NULL DEFAULT 'CONTACT_FORM'
        CHECK (source IN ('CONTACT_FORM', 'LOG_A_JOB', 'FM_TOOL_REPORT', 'WEBSITE')),
    ADD COLUMN IF NOT EXISTS source_page  TEXT DEFAULT '/contact',
    ADD COLUMN IF NOT EXISTS status       TEXT NOT NULL DEFAULT 'NEW'
        CHECK (status IN ('NEW', 'REVIEWED', 'QUALIFIED', 'ARCHIVED')),
    ADD COLUMN IF NOT EXISTS is_read      BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS admin_notes  TEXT DEFAULT '',
    ADD COLUMN IF NOT EXISTS reviewed_at  TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_tafm_enquiries_unread ON tafm_enquiries(is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tafm_enquiries_status ON tafm_enquiries(status, created_at DESC);

-- Website-only management settings (singleton row id = 'default')
CREATE TABLE IF NOT EXISTS website_settings (
    id                  TEXT PRIMARY KEY DEFAULT 'default',
    announcement_active BOOLEAN NOT NULL DEFAULT false,
    announcement_text   TEXT NOT NULL DEFAULT '',
    maintenance_mode    BOOLEAN NOT NULL DEFAULT false,
    primary_phone       TEXT NOT NULL DEFAULT '020 4617 0228',
    primary_email       TEXT NOT NULL DEFAULT 'enquiries@tafm.co.uk',
    helpdesk_email      TEXT NOT NULL DEFAULT 'helpdesk@tafm.co.uk',
    updated_by          TEXT,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO website_settings (id) VALUES ('default')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY website_settings_admin_all ON website_settings
    FOR ALL USING (auth_is_tafm_admin());

CREATE POLICY enquiries_admin_all ON tafm_enquiries
    FOR ALL USING (auth_is_tafm_admin());
