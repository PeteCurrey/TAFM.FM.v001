-- ============================================================================
-- TAFM SUPPLIER & ENGINEER ECOSYSTEM MIGRATION (008)
-- ============================================================================
-- Directive 020: Supplier onboarding/administration, operatives, engineer
-- qualifications & expiry gating, and role-scoped ecosystem communications.
-- ============================================================================

CREATE TABLE IF NOT EXISTS supplier_profiles (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id     UUID NOT NULL UNIQUE REFERENCES organisations(id) ON DELETE CASCADE,
    company_name        TEXT NOT NULL,
    primary_trades      TEXT[] NOT NULL DEFAULT '{}',
    geographic_coverage TEXT[] NOT NULL DEFAULT '{}',
    accreditations      TEXT[] NOT NULL DEFAULT '{}',
    onboarding_status   TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION'
        CHECK (onboarding_status IN ('PENDING_VERIFICATION', 'APPROVED', 'SUSPENDED')),
    insurance_provider  TEXT,
    insurance_policy_no TEXT,
    insurance_expiry    DATE,
    insurance_verified  BOOLEAN NOT NULL DEFAULT false,
    verified_by_id      UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    verified_at         TIMESTAMPTZ,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS supplier_operatives (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    full_name           TEXT NOT NULL,
    email               TEXT NOT NULL,
    phone               TEXT,
    trade_specialisms   TEXT[] NOT NULL DEFAULT '{}',
    availability_status TEXT NOT NULL DEFAULT 'AVAILABLE'
        CHECK (availability_status IN ('AVAILABLE', 'ON_JOB', 'OFF_SHIFT', 'ON_LEAVE')),
    is_active           BOOLEAN NOT NULL DEFAULT true,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS engineer_qualifications (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    engineer_user_id    UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    qualification_name  TEXT NOT NULL, -- e.g. 'F-GAS', 'NICEIC_QS', 'GAS_SAFE', 'IPAF'
    issuing_body        TEXT NOT NULL,
    certificate_number  TEXT NOT NULL,
    expires_at          DATE NOT NULL,
    verified            BOOLEAN NOT NULL DEFAULT false,
    verified_by_id      UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ecosystem_communications (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    work_order_id       UUID REFERENCES work_orders(id) ON DELETE CASCADE,
    supplier_org_id     UUID REFERENCES organisations(id) ON DELETE SET NULL,
    engineer_user_id    UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    sender_id           UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    sender_name         TEXT NOT NULL,
    sender_role         TEXT NOT NULL,
    visibility          TEXT NOT NULL DEFAULT 'ALL_PARTIES'
        CHECK (visibility IN ('ALL_PARTIES', 'TAFM_SUPPLIER', 'TAFM_ENGINEER', 'CLIENT_TAFM')),
    message             TEXT NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE supplier_profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_operatives      ENABLE ROW LEVEL SECURITY;
ALTER TABLE engineer_qualifications  ENABLE ROW LEVEL SECURITY;
ALTER TABLE ecosystem_communications ENABLE ROW LEVEL SECURITY;

CREATE POLICY supplier_profiles_isolation ON supplier_profiles
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY supplier_operatives_isolation ON supplier_operatives
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY engineer_quals_isolation ON engineer_qualifications
    FOR ALL USING (
        auth_is_tafm_admin()
        OR engineer_user_id = auth.uid()
        OR auth_has_org_access(organisation_id)
    );

CREATE POLICY ecosystem_comms_isolation ON ecosystem_communications
    FOR ALL USING (
        auth_is_tafm_admin()
        OR auth_has_org_access(organisation_id)
        OR (supplier_org_id IS NOT NULL AND auth_has_org_access(supplier_org_id))
        OR (engineer_user_id = auth.uid())
    );
