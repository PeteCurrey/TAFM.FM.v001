-- ============================================================================
-- TAFM CLIENT EXPERIENCE & EXECUTIVE INTELLIGENCE MIGRATION (007)
-- ============================================================================
-- Directive 019: Centralised client communications & configurable portal
-- preferences, notification settings, and reporting recipients.
-- ============================================================================

CREATE TABLE IF NOT EXISTS client_communications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID REFERENCES sites(id) ON DELETE SET NULL,
    category        TEXT NOT NULL CHECK (category IN (
        'WORK_ORDER',
        'SUPPLIER',
        'SERVICE_UPDATE',
        'APPROVAL_REQUEST',
        'COMPLIANCE_NOTICE',
        'DOCUMENT',
        'ANNOUNCEMENT'
    )),
    subject         TEXT NOT NULL,
    body            TEXT NOT NULL,
    sender_name     TEXT NOT NULL,
    sender_id       UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    reference_code  TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS client_portal_settings (
    organisation_id       UUID PRIMARY KEY REFERENCES organisations(id) ON DELETE CASCADE,
    dashboard_preferences JSONB NOT NULL DEFAULT '{"period":"30D","visibleKpis":["health","properties","openJobs","critical","sla","compliance","ppm","approvals","spend","renewals"]}'::jsonb,
    notification_settings JSONB NOT NULL DEFAULT '{"p1Alerts":true,"complianceReminders":true,"quoteApprovals":true,"weeklyDigest":true}'::jsonb,
    reporting_recipients  TEXT[] NOT NULL DEFAULT '{}',
    updated_by_id         UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE client_communications  ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_portal_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY client_comms_isolation ON client_communications
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY client_settings_isolation ON client_portal_settings
    FOR ALL USING (auth_has_org_access(organisation_id));
