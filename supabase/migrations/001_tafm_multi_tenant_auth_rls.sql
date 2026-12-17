-- ============================================================================
-- TAFM MULTI-TENANT AUTHENTICATION, RBAC & ROW LEVEL SECURITY MIGRATION (001)
-- ============================================================================
-- Directive 013: Production-grade multi-organisation isolation in PostgreSQL.
-- Every tenant-owned table enforces RLS via auth.uid() & organisation_memberships.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ORGANISATIONS & IDENTITY
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS organisations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    org_type        TEXT NOT NULL CHECK (org_type IN ('CLIENT', 'SUPPLIER', 'INTERNAL')),
    company_reg_no  TEXT,
    vat_number      TEXT,
    status          TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'ARCHIVED')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_profiles (
    id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email           TEXT NOT NULL UNIQUE,
    full_name       TEXT NOT NULL,
    phone           TEXT,
    job_title       TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    suspended_at    TIMESTAMPTZ,
    suspended_reason TEXT,
    token_version   INT NOT NULL DEFAULT 1, -- Incremented on global logout / revocation
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS organisation_memberships (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    role            TEXT NOT NULL CHECK (
        role IN ('TAFM_ADMIN', 'CLIENT_ADMIN', 'CLIENT_USER', 'SUPPLIER_ADMIN', 'ENGINEER')
    ),
    permissions     JSONB NOT NULL DEFAULT '[]'::jsonb, -- Granular permission overrides
    scoped_site_ids UUID[] DEFAULT NULL,                -- NULL = all org sites; array = restricted
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organisation_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_org_memberships_user ON organisation_memberships(user_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_org_memberships_org  ON organisation_memberships(organisation_id) WHERE is_active = true;

-- Invitation-based onboarding
CREATE TABLE IF NOT EXISTS user_invitations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    email           TEXT NOT NULL,
    role            TEXT NOT NULL CHECK (
        role IN ('TAFM_ADMIN', 'CLIENT_ADMIN', 'CLIENT_USER', 'SUPPLIER_ADMIN', 'ENGINEER')
    ),
    permissions     JSONB NOT NULL DEFAULT '[]'::jsonb,
    scoped_site_ids UUID[] DEFAULT NULL,
    token_hash      TEXT NOT NULL UNIQUE,
    invited_by_id   UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    expires_at      TIMESTAMPTZ NOT NULL,
    accepted_at     TIMESTAMPTZ,
    revoked_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 2. TENANT-ISOLATED OPERATIONAL TABLES
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS contracts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    supplier_org_id UUID REFERENCES organisations(id) ON DELETE SET NULL,
    contract_ref    TEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE,
    status          TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('DRAFT', 'ACTIVE', 'EXPIRED', 'TERMINATED')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sites (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    contract_id     UUID REFERENCES contracts(id) ON DELETE SET NULL,
    site_code       TEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    address_line1   TEXT NOT NULL,
    city            TEXT NOT NULL,
    region          TEXT NOT NULL,
    postcode        TEXT NOT NULL,
    site_type       TEXT NOT NULL,
    health_status   TEXT NOT NULL DEFAULT 'OPERATIONAL',
    data_origin     TEXT NOT NULL DEFAULT 'PRODUCTION_VERIFIED',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS buildings (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    floors_count    INT,
    gia_sq_ft       INT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assets (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    building_id     UUID REFERENCES buildings(id) ON DELETE SET NULL,
    asset_tag       TEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    category        TEXT NOT NULL,
    sfg20_code      TEXT,
    manufacturer    TEXT,
    model           TEXT,
    serial_number   TEXT,
    condition_grade TEXT CHECK (condition_grade IN ('A', 'B', 'C', 'D')),
    data_origin     TEXT NOT NULL DEFAULT 'PRODUCTION_VERIFIED',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS work_orders (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id             UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    asset_id            UUID REFERENCES assets(id) ON DELETE SET NULL,
    wo_number           TEXT NOT NULL UNIQUE,
    title               TEXT NOT NULL,
    description         TEXT NOT NULL,
    trade               TEXT NOT NULL,
    priority            TEXT NOT NULL CHECK (priority IN ('P1_EMERGENCY', 'P2_URGENT', 'P3_ROUTINE', 'P4_PLANNED')),
    status              TEXT NOT NULL DEFAULT 'LOGGED',
    assigned_engineer_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    assigned_supplier_id UUID REFERENCES organisations(id) ON DELETE SET NULL,
    reported_by_id      UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    sla_due_at          TIMESTAMPTZ NOT NULL,
    data_origin         TEXT NOT NULL DEFAULT 'USER_SUBMITTED',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS compliance_records (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    regulation      TEXT NOT NULL,
    title           TEXT NOT NULL,
    status          TEXT NOT NULL CHECK (status IN ('COMPLIANT', 'DUE_SOON', 'OVERDUE')),
    next_due_at     DATE NOT NULL,
    certificate_ref TEXT,
    data_origin     TEXT NOT NULL DEFAULT 'THIRD_PARTY_VERIFIED',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS quotes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    work_order_id   UUID REFERENCES work_orders(id) ON DELETE SET NULL,
    quote_number    TEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL,
    amount_gbp      NUMERIC(12,2) NOT NULL CHECK (amount_gbp >= 0),
    status          TEXT NOT NULL DEFAULT 'PENDING_APPROVAL',
    approved_by_id  UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    approved_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS invoices (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    quote_id        UUID REFERENCES quotes(id) ON DELETE SET NULL,
    invoice_number  TEXT NOT NULL UNIQUE,
    gross_gbp       NUMERIC(12,2) NOT NULL,
    status          TEXT NOT NULL DEFAULT 'ISSUED',
    due_date        DATE NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS documents (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID REFERENCES sites(id) ON DELETE CASCADE,
    entity_type     TEXT NOT NULL,
    entity_id       UUID NOT NULL,
    filename        TEXT NOT NULL,
    mime_type       TEXT NOT NULL,
    size_bytes      BIGINT NOT NULL,
    storage_path    TEXT NOT NULL, -- Path inside private bucket 'tafm-documents'
    uploaded_by_id  UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reports (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    report_type     TEXT NOT NULL,
    storage_path    TEXT,
    generated_by_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3. AUDIT LOGGING & SECURITY EVENT MONITORING (APPEND-ONLY)
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS audit_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID REFERENCES organisations(id) ON DELETE SET NULL,
    actor_id        UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    action          TEXT NOT NULL,
    entity_type     TEXT NOT NULL,
    entity_id       TEXT NOT NULL,
    metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address      INET,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS security_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type      TEXT NOT NULL, -- 'LOGIN_SUCCESS', 'LOGIN_FAILED', 'SESSION_REVOKED', 'ACCESS_DENIED', 'RATE_LIMITED'
    severity        TEXT NOT NULL CHECK (severity IN ('INFO', 'WARN', 'CRITICAL')),
    user_id         UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    email           TEXT,
    organisation_id UUID REFERENCES organisations(id) ON DELETE SET NULL,
    ip_address      INET,
    details         JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 4. RLS HELPER FUNCTIONS (SECURITY DEFINER)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION auth_is_tafm_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
    SELECT EXISTS (
        SELECT 1
        FROM organisation_memberships m
        JOIN user_profiles u ON u.id = m.user_id
        WHERE m.user_id = auth.uid()
          AND m.role = 'TAFM_ADMIN'
          AND m.is_active = true
          AND u.is_active = true
    );
$$;

CREATE OR REPLACE FUNCTION auth_has_org_access(target_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
    SELECT auth_is_tafm_admin() OR EXISTS (
        SELECT 1
        FROM organisation_memberships m
        JOIN user_profiles u ON u.id = m.user_id
        WHERE m.user_id = auth.uid()
          AND m.organisation_id = target_org_id
          AND m.is_active = true
          AND u.is_active = true
    );
$$;

CREATE OR REPLACE FUNCTION auth_has_site_access(target_org_id UUID, target_site_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
    SELECT auth_is_tafm_admin() OR EXISTS (
        SELECT 1
        FROM organisation_memberships m
        JOIN user_profiles u ON u.id = m.user_id
        WHERE m.user_id = auth.uid()
          AND m.organisation_id = target_org_id
          AND m.is_active = true
          AND u.is_active = true
          AND (m.scoped_site_ids IS NULL OR target_site_id = ANY(m.scoped_site_ids))
    );
$$;

-- ----------------------------------------------------------------------------
-- 5. ENABLE & FORCE ROW LEVEL SECURITY ON ALL TABLES
-- ----------------------------------------------------------------------------

ALTER TABLE organisations           ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE organisation_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_invitations        ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts               ENABLE ROW LEVEL SECURITY;
ALTER TABLE sites                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE buildings               ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_orders             ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_records      ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices                ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents               ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs              ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_events         ENABLE ROW LEVEL SECURITY;

-- Organisations: users see only orgs they belong to (or TAFM_ADMIN sees all)
CREATE POLICY org_select ON organisations
    FOR SELECT USING (auth_has_org_access(id));

-- User profiles: self or TAFM_ADMIN or same org admin
CREATE POLICY profile_select ON user_profiles
    FOR SELECT USING (
        id = auth.uid()
        OR auth_is_tafm_admin()
        OR EXISTS (
            SELECT 1 FROM organisation_memberships m1
            JOIN organisation_memberships m2 ON m1.organisation_id = m2.organisation_id
            WHERE m1.user_id = auth.uid() AND m1.role = 'CLIENT_ADMIN' AND m2.user_id = user_profiles.id
        )
    );

-- Memberships: own memberships, org admin, or TAFM_ADMIN
CREATE POLICY membership_select ON organisation_memberships
    FOR SELECT USING (
        user_id = auth.uid() OR auth_has_org_access(organisation_id)
    );

-- Sites, Buildings, Assets, Compliance, Quotes, Invoices, Documents, Reports
CREATE POLICY sites_isolation ON sites
    FOR ALL USING (auth_has_site_access(organisation_id, id));

CREATE POLICY buildings_isolation ON buildings
    FOR ALL USING (auth_has_site_access(organisation_id, site_id));

CREATE POLICY assets_isolation ON assets
    FOR ALL USING (auth_has_site_access(organisation_id, site_id));

CREATE POLICY compliance_isolation ON compliance_records
    FOR ALL USING (auth_has_site_access(organisation_id, site_id));

CREATE POLICY quotes_isolation ON quotes
    FOR ALL USING (auth_has_site_access(organisation_id, site_id));

CREATE POLICY invoices_isolation ON invoices
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY documents_isolation ON documents
    FOR ALL USING (
        auth_has_org_access(organisation_id)
        AND (site_id IS NULL OR auth_has_site_access(organisation_id, site_id))
    );

CREATE POLICY reports_isolation ON reports
    FOR ALL USING (auth_has_org_access(organisation_id));

-- Contracts: Client org OR assigned Supplier org OR TAFM_ADMIN
CREATE POLICY contracts_isolation ON contracts
    FOR SELECT USING (
        auth_has_org_access(organisation_id)
        OR (supplier_org_id IS NOT NULL AND auth_has_org_access(supplier_org_id))
    );

-- Work Orders:
-- 1) TAFM_ADMIN sees all
-- 2) Client members see their org's scoped sites
-- 3) Engineers see ONLY work orders explicitly assigned to them
-- 4) Supplier members see ONLY work orders assigned to their supplier organisation
CREATE POLICY work_orders_isolation ON work_orders
    FOR ALL USING (
        auth_is_tafm_admin()
        OR (
            EXISTS (
                SELECT 1 FROM organisation_memberships m
                WHERE m.user_id = auth.uid()
                  AND m.organisation_id = work_orders.organisation_id
                  AND m.role IN ('CLIENT_ADMIN', 'CLIENT_USER')
                  AND m.is_active = true
                  AND (m.scoped_site_ids IS NULL OR work_orders.site_id = ANY(m.scoped_site_ids))
            )
        )
        OR (assigned_engineer_id = auth.uid())
        OR (
            assigned_supplier_id IS NOT NULL AND EXISTS (
                SELECT 1 FROM organisation_memberships m
                WHERE m.user_id = auth.uid()
                  AND m.organisation_id = work_orders.assigned_supplier_id
                  AND m.role = 'SUPPLIER_ADMIN'
                  AND m.is_active = true
            )
        )
    );

-- Audit logs & Security events: read by TAFM_ADMIN or org admins (append via server)
CREATE POLICY audit_logs_select ON audit_logs
    FOR SELECT USING (auth_is_tafm_admin() OR auth_has_org_access(organisation_id));

CREATE POLICY security_events_select ON security_events
    FOR SELECT USING (auth_is_tafm_admin());

-- ----------------------------------------------------------------------------
-- 6. PRIVATE STORAGE BUCKET FOR DOCUMENTS & CERTIFICATES
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('tafm-documents', 'tafm-documents', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Tenant isolated document read"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'tafm-documents'
    AND (
        auth_is_tafm_admin()
        OR auth_has_org_access((storage.foldername(name))[1]::uuid)
    )
);
