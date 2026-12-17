-- ============================================================================
-- TAFM FM OPERATIONS ENGINE MIGRATION (003)
-- ============================================================================
-- Directive 015: Full work order lifecycle, SLA tracking, PPM scheduling,
-- engineer/supplier allocation, field job sheets, and immutable audit events.
-- ============================================================================

-- 1. Extend work_orders with full 10-stage lifecycle + cancellation/reopening
ALTER TABLE work_orders
    DROP CONSTRAINT IF EXISTS work_orders_status_check;

ALTER TABLE work_orders
    ADD COLUMN IF NOT EXISTS location_detail TEXT,
    ADD COLUMN IF NOT EXISTS appointment_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS labour_cost_gbp NUMERIC(10,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS material_cost_gbp NUMERIC(10,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS completion_notes TEXT,
    ADD COLUMN IF NOT EXISTS client_verified_by_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS client_verified_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS cancelled_reason TEXT,
    ADD COLUMN IF NOT EXISTS reopened_count INT NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS ppm_schedule_id UUID;

ALTER TABLE work_orders
    ADD CONSTRAINT work_orders_status_check CHECK (status IN (
        'REPORTED',
        'TRIAGED',
        'APPROVED',
        'ASSIGNED',
        'ACCEPTED',
        'IN_PROGRESS',
        'ON_HOLD',
        'COMPLETED',
        'VERIFIED',
        'CLOSED',
        'CANCELLED',
        -- Legacy compatibility values
        'LOGGED',
        'DISPATCHED',
        'AWAITING_ACCESS',
        'AWAITING_APPROVAL'
    ));

-- 2. Configurable SLA Policies
CREATE TABLE IF NOT EXISTS sla_policies (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id     UUID REFERENCES organisations(id) ON DELETE CASCADE, -- NULL = global default
    contract_id         UUID REFERENCES contracts(id) ON DELETE CASCADE,
    priority            TEXT NOT NULL CHECK (priority IN ('P1_EMERGENCY', 'P2_URGENT', 'P3_ROUTINE', 'P4_PLANNED')),
    service_type        TEXT NOT NULL DEFAULT 'ALL',
    response_minutes    INT NOT NULL,
    attendance_minutes  INT NOT NULL,
    resolution_minutes  INT NOT NULL,
    business_hours_only BOOLEAN NOT NULL DEFAULT false,
    exclusions          TEXT[] NOT NULL DEFAULT '{}',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Work Order SLA Tracking
CREATE TABLE IF NOT EXISTS work_order_sla_tracking (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_order_id       UUID NOT NULL UNIQUE REFERENCES work_orders(id) ON DELETE CASCADE,
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    sla_policy_id       UUID REFERENCES sla_policies(id) ON DELETE SET NULL,
    response_due_at     TIMESTAMPTZ NOT NULL,
    attendance_due_at   TIMESTAMPTZ NOT NULL,
    resolution_due_at   TIMESTAMPTZ NOT NULL,
    acknowledged_at     TIMESTAMPTZ,
    arrived_at          TIMESTAMPTZ,
    resolved_at         TIMESTAMPTZ,
    paused_at           TIMESTAMPTZ,
    pause_reason        TEXT,
    total_paused_minutes INT NOT NULL DEFAULT 0,
    breach_status       TEXT NOT NULL DEFAULT 'ON_TRACK'
        CHECK (breach_status IN ('ON_TRACK', 'AT_RISK', 'BREACHED', 'PAUSED', 'MET'))
);

-- 4. Work Order Audit Events (Immutable)
CREATE TABLE IF NOT EXISTS work_order_events (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_order_id       UUID NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    actor_id            UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    actor_name          TEXT NOT NULL,
    event_type          TEXT NOT NULL, -- 'STATUS_CHANGE' | 'ASSIGNMENT' | 'SLA_PAUSE' | 'SLA_RESUME' | 'COST_UPDATE' | 'EVIDENCE' | 'VERIFICATION'
    from_status         TEXT,
    to_status           TEXT,
    note                TEXT NOT NULL,
    metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Work Order Parts, Materials & Labour Line Items
CREATE TABLE IF NOT EXISTS work_order_materials (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_order_id       UUID NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    item_type           TEXT NOT NULL CHECK (item_type IN ('LABOUR', 'MATERIAL')),
    description         TEXT NOT NULL,
    quantity            NUMERIC(10,2) NOT NULL DEFAULT 1,
    unit_cost_gbp       NUMERIC(10,2) NOT NULL DEFAULT 0,
    total_cost_gbp      NUMERIC(10,2) NOT NULL DEFAULT 0,
    recorded_by_id      UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Work Order Evidence (Before/After Photos, Checklists, Customer Signatures)
CREATE TABLE IF NOT EXISTS work_order_evidence (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_order_id       UUID NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    evidence_type       TEXT NOT NULL CHECK (evidence_type IN ('BEFORE_PHOTO', 'AFTER_PHOTO', 'CHECKLIST', 'SIGNATURE', 'JOB_SHEET')),
    storage_path        TEXT,
    payload_json        JSONB NOT NULL DEFAULT '{}'::jsonb,
    captured_offline    BOOLEAN NOT NULL DEFAULT false,
    captured_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    uploaded_by_id      UUID REFERENCES user_profiles(id) ON DELETE SET NULL
);

-- 7. Configurable PPM Scheduling Engine
CREATE TABLE IF NOT EXISTS ppm_schedules (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id             UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    asset_id            UUID REFERENCES assets(id) ON DELETE SET NULL,
    title               TEXT NOT NULL,
    trade               TEXT NOT NULL,
    sfg20_task_ref      TEXT,
    frequency           TEXT NOT NULL CHECK (frequency IN ('WEEKLY', 'MONTHLY', 'QUARTERLY', 'SEMI_ANNUAL', 'ANNUAL', 'FIVE_YEAR')),
    seasonal_window     TEXT, -- e.g. 'AUTUMN_HEATING_PREP', 'SPRING_CHILLER_PREP', or NULL
    is_statutory        BOOLEAN NOT NULL DEFAULT false,
    next_due_date       DATE NOT NULL,
    last_generated_at   TIMESTAMPTZ,
    assigned_engineer_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    assigned_supplier_id UUID REFERENCES organisations(id) ON DELETE SET NULL,
    auto_generate       BOOLEAN NOT NULL DEFAULT true,
    is_active           BOOLEAN NOT NULL DEFAULT true,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Engineer Profiles for Scheduling & Allocation
CREATE TABLE IF NOT EXISTS engineer_profiles (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL UNIQUE REFERENCES user_profiles(id) ON DELETE CASCADE,
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    full_name           TEXT NOT NULL,
    trades              TEXT[] NOT NULL DEFAULT '{}',
    certifications      TEXT[] NOT NULL DEFAULT '{}', -- e.g. {'NICEIC', 'F-GAS', 'GAS_SAFE', 'IPAF'}
    home_region         TEXT NOT NULL,
    latitude            NUMERIC(9,6),
    longitude           NUMERIC(9,6),
    availability_status TEXT NOT NULL DEFAULT 'AVAILABLE' CHECK (availability_status IN ('AVAILABLE', 'ON_JOB', 'OFF_SHIFT', 'ON_LEAVE')),
    max_concurrent_jobs INT NOT NULL DEFAULT 4,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE sla_policies            ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_order_sla_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_order_events       ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_order_materials    ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_order_evidence     ENABLE ROW LEVEL SECURITY;
ALTER TABLE ppm_schedules           ENABLE ROW LEVEL SECURITY;
ALTER TABLE engineer_profiles       ENABLE ROW LEVEL SECURITY;

CREATE POLICY sla_policies_read ON sla_policies
    FOR SELECT USING (organisation_id IS NULL OR auth_has_org_access(organisation_id));

CREATE POLICY wo_sla_isolation ON work_order_sla_tracking
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY wo_events_isolation ON work_order_events
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY wo_materials_isolation ON work_order_materials
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY wo_evidence_isolation ON work_order_evidence
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY ppm_schedules_isolation ON ppm_schedules
    FOR ALL USING (auth_has_site_access(organisation_id, site_id));

CREATE POLICY engineer_profiles_isolation ON engineer_profiles
    FOR SELECT USING (auth_is_tafm_admin() OR user_id = auth.uid() OR auth_has_org_access(organisation_id));
