-- ============================================================================
-- TAFM STATUTORY COMPLIANCE & ASSURANCE ENGINE MIGRATION (004)
-- ============================================================================
-- Directive 016: Configurable requirements, 9-stage compliance lifecycle,
-- evidence traceability, remedial actions, and immutable audit history.
-- ============================================================================

-- 1. Configurable Compliance Requirements (No universal applicability assumption)
CREATE TABLE IF NOT EXISTS compliance_requirements (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id         UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id                 UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    asset_id                UUID REFERENCES assets(id) ON DELETE SET NULL,
    requirement_ref         TEXT NOT NULL UNIQUE,
    title                   TEXT NOT NULL,
    category                TEXT NOT NULL CHECK (category IN (
        'EICR',
        'GAS_SAFETY',
        'FIRE_RISK_ASSESSMENT',
        'FIRE_ALARM',
        'EMERGENCY_LIGHTING',
        'FIRE_EXTINGUISHERS',
        'SPRINKLER_SYSTEMS',
        'LEGIONELLA_ACOP_L8',
        'WATER_HYGIENE',
        'F_GAS',
        'LOLER',
        'ASBESTOS',
        'PRESSURE_SYSTEMS',
        'HVAC_INSPECTIONS',
        'ACCESS_EQUIPMENT',
        'CONTRACT_SPECIFIC'
    )),
    legislation_ref         TEXT NOT NULL,
    applicability_status    TEXT NOT NULL DEFAULT 'APPLICABLE'
        CHECK (applicability_status IN ('APPLICABLE', 'NOT_APPLICABLE')),
    applicability_rationale TEXT NOT NULL DEFAULT 'Configured per site asset & property profile',
    renewal_months          INT NOT NULL DEFAULT 12 CHECK (renewal_months > 0),
    reminder_days_before    INT NOT NULL DEFAULT 30 CHECK (reminder_days_before >= 0),
    supplier_org_id         UUID REFERENCES organisations(id) ON DELETE SET NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Compliance Inspections & 9-Stage Lifecycle
CREATE TABLE IF NOT EXISTS compliance_inspections (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id         UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    requirement_id          UUID NOT NULL REFERENCES compliance_requirements(id) ON DELETE CASCADE,
    site_id                 UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    asset_id                UUID REFERENCES assets(id) ON DELETE SET NULL,
    lifecycle_stage         TEXT NOT NULL DEFAULT 'REQUIREMENT_CREATED' CHECK (lifecycle_stage IN (
        'REQUIREMENT_CREATED',
        'SCHEDULED',
        'INSPECTION_BOOKED',
        'INSPECTION_COMPLETED',
        'EVIDENCE_SUBMITTED',
        'REVIEWED',
        'COMPLIANT',
        'REMEDIAL_ACTION_REQUIRED',
        'VERIFIED',
        'CLOSED'
    )),
    radar_status            TEXT NOT NULL DEFAULT 'AWAITING_EVIDENCE' CHECK (radar_status IN (
        'COMPLIANT',
        'DUE_SOON',
        'OVERDUE',
        'FAILED_INSPECTION',
        'AWAITING_EVIDENCE',
        'REMEDIAL_ACTION_OUTSTANDING',
        'NOT_APPLICABLE'
    )),
    inspection_date         DATE,
    due_date                DATE NOT NULL,
    expiry_date             DATE,
    competent_person        TEXT,
    competent_organisation  TEXT,
    certificate_number      TEXT,
    document_id             UUID REFERENCES documents(id) ON DELETE SET NULL,
    findings                TEXT,
    defects_count           INT NOT NULL DEFAULT 0,
    ai_extraction_summary   JSONB, -- Advisory metadata only; never certifies compliance
    verified_by_id          UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    verified_at             TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Remedial Actions linked to Compliance Inspections
CREATE TABLE IF NOT EXISTS compliance_remedial_actions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id         UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    inspection_id           UUID NOT NULL REFERENCES compliance_inspections(id) ON DELETE CASCADE,
    work_order_id           UUID REFERENCES work_orders(id) ON DELETE SET NULL,
    title                   TEXT NOT NULL,
    severity                TEXT NOT NULL CHECK (severity IN ('C1_DANGER', 'C2_URGENT', 'C3_IMPROVEMENT', 'ADVISORY')),
    status                  TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED')),
    due_date                DATE NOT NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Immutable Compliance Audit Events
CREATE TABLE IF NOT EXISTS compliance_audit_events (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id         UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    inspection_id           UUID NOT NULL REFERENCES compliance_inspections(id) ON DELETE CASCADE,
    actor_id                UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    actor_name              TEXT NOT NULL,
    action                  TEXT NOT NULL,
    from_stage              TEXT,
    to_stage                TEXT,
    note                    TEXT NOT NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE compliance_requirements     ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_inspections      ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_remedial_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_audit_events     ENABLE ROW LEVEL SECURITY;

CREATE POLICY cmp_req_isolation ON compliance_requirements
    FOR ALL USING (auth_has_site_access(organisation_id, site_id));

CREATE POLICY cmp_insp_isolation ON compliance_inspections
    FOR ALL USING (auth_has_site_access(organisation_id, site_id));

CREATE POLICY cmp_rem_isolation ON compliance_remedial_actions
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY cmp_audit_isolation ON compliance_audit_events
    FOR ALL USING (auth_has_org_access(organisation_id));
