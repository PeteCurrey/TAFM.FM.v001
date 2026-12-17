-- ============================================================================
-- TAFM COMMERCIAL MANAGEMENT MIGRATION (005)
-- ============================================================================
-- Directive 017: Contracts, quotations workflow, configurable approval
-- thresholds, purchase orders, invoices, and immutable commercial approvals.
-- ============================================================================

-- 1. Extend contracts with full commercial terms
ALTER TABLE contracts
    ADD COLUMN IF NOT EXISTS renewal_date DATE,
    ADD COLUMN IF NOT EXISTS service_schedule TEXT,
    ADD COLUMN IF NOT EXISTS included_services TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS exclusions TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS pricing_structure TEXT NOT NULL DEFAULT 'FIXED_PPM_PLUS_REACTIVE',
    ADD COLUMN IF NOT EXISTS annual_value_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS budget_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS variations_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS document_id UUID REFERENCES documents(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS contract_site_allocations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    contract_id     UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    allocated_budget_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    UNIQUE (contract_id, site_id)
);

-- 2. Extend quotes with costing breakdown & 7-stage workflow
ALTER TABLE quotes
    ADD COLUMN IF NOT EXISTS labour_cost_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS material_cost_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS subcontractor_cost_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS margin_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS net_amount_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS vat_rate_pct NUMERIC(5,2) NOT NULL DEFAULT 20,
    ADD COLUMN IF NOT EXISTS vat_amount_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS gross_amount_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS approval_limit_gbp NUMERIC(12,2),
    ADD COLUMN IF NOT EXISTS query_notes TEXT,
    ADD COLUMN IF NOT EXISTS converted_work_order_id UUID REFERENCES work_orders(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS converted_po_id UUID;

-- 3. Configurable Approval Thresholds
CREATE TABLE IF NOT EXISTS approval_thresholds (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    role            TEXT NOT NULL CHECK (role IN ('TAFM_ADMIN', 'CLIENT_ADMIN', 'CLIENT_USER')),
    max_quote_gbp   NUMERIC(12,2) NOT NULL DEFAULT 5000,
    max_po_gbp      NUMERIC(12,2) NOT NULL DEFAULT 5000,
    authority_label TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organisation_id, role)
);

-- 4. Immutable Commercial Approval Ledger
CREATE TABLE IF NOT EXISTS commercial_approval_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    entity_type     TEXT NOT NULL CHECK (entity_type IN ('QUOTE', 'PURCHASE_ORDER', 'INVOICE', 'CONTRACT_VARIATION')),
    entity_id       UUID NOT NULL,
    decision        TEXT NOT NULL CHECK (decision IN ('APPROVED', 'QUERIED', 'REJECTED', 'CONVERTED')),
    amount_gbp      NUMERIC(12,2) NOT NULL,
    authority_used  TEXT NOT NULL,
    approved_by_id  UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    approved_by_name TEXT NOT NULL,
    note            TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Purchase Orders (create if not exists from schema doc + extend)
CREATE TABLE IF NOT EXISTS purchase_orders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    contract_id     UUID REFERENCES contracts(id) ON DELETE SET NULL,
    site_id         UUID REFERENCES sites(id) ON DELETE SET NULL,
    work_order_id   UUID REFERENCES work_orders(id) ON DELETE SET NULL,
    quote_id        UUID REFERENCES quotes(id) ON DELETE SET NULL,
    supplier_org_id UUID REFERENCES organisations(id) ON DELETE SET NULL,
    po_number       TEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL,
    committed_gbp   NUMERIC(12,2) NOT NULL CHECK (committed_gbp >= 0),
    status          TEXT NOT NULL DEFAULT 'REQUISITION' CHECK (status IN (
        'REQUISITION',
        'PENDING_APPROVAL',
        'ISSUED',
        'ACCEPTED',
        'DELIVERED',
        'INVOICED',
        'CLOSED'
    )),
    delivery_confirmed_at TIMESTAMPTZ,
    delivery_confirmed_by_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    invoice_matched BOOLEAN NOT NULL DEFAULT false,
    issued_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Extend invoices with full commercial linkage
ALTER TABLE invoices
    ADD COLUMN IF NOT EXISTS supplier_org_id UUID REFERENCES organisations(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS contract_id UUID REFERENCES contracts(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS site_id UUID REFERENCES sites(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS work_order_id UUID REFERENCES work_orders(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS purchase_order_id UUID REFERENCES purchase_orders(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS net_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS vat_gbp NUMERIC(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'ISSUED'
        CHECK (payment_status IN ('ISSUED', 'MATCHED', 'APPROVED', 'PAID_EXTERNAL', 'DISPUTED'));

-- Enable RLS
ALTER TABLE contract_site_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_thresholds       ENABLE ROW LEVEL SECURITY;
ALTER TABLE commercial_approval_logs  ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders           ENABLE ROW LEVEL SECURITY;

CREATE POLICY csa_isolation ON contract_site_allocations
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY thresholds_isolation ON approval_thresholds
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY approval_logs_isolation ON commercial_approval_logs
    FOR SELECT USING (auth_has_org_access(organisation_id));

CREATE POLICY po_isolation ON purchase_orders
    FOR ALL USING (
        auth_has_org_access(organisation_id)
        OR (supplier_org_id IS NOT NULL AND auth_has_org_access(supplier_org_id))
    );
