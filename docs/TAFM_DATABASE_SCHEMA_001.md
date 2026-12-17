# TAFM Relational Database Schema Specification (001)

**Document ID:** `TAFM_DATABASE_SCHEMA_001`  
**Engine:** PostgreSQL 15+ (Supabase Managed)  
**Date:** 2026-12-17  

---

## 1. Design Principles

1. **Multi-Organisation by Default:** Every operational table carries `organisation_id UUID NOT NULL REFERENCES organisations(id)` (or inherits it strictly through a non-nullable parent FK) to enable deterministic Supabase Row Level Security (RLS).
2. **Data Provenance & Honesty:** Operational tables include `data_origin` (`PRODUCTION_VERIFIED`, `USER_SUBMITTED`, `AI_GENERATED`, `THIRD_PARTY_VERIFIED`, `DEMONSTRATION`) and `created_at` / `updated_at` timestamps.
3. **Soft-Delete & Retention:** Financial, compliance, and audit records are never hard-deleted; `archived_at` is used for lifecycle retirement while retaining statutory auditability (minimum 7 years for financial/statutory compliance records).
4. **Existing Table Compatibility:** Preserves `tafm_enquiries` (used by `/api/enquiries` and `/api/tools/email`) alongside the new CAFM core schema.

---

## 2. Entity Relationship Overview

```mermaid
erDiagram
    organisations ||--o{ organisation_memberships : "has"
    users ||--o{ organisation_memberships : "belongs to"
    organisations ||--o{ client_accounts : "owns"
    organisations ||--o{ contracts : "governs"
    organisations ||--o{ portfolios : "groups"
    portfolios ||--o{ sites : "contains"
    sites ||--o{ building_zones : "subdivides"
    sites ||--o{ assets : "houses"
    building_zones ||--o{ assets : "locates"
    assets ||--o{ maintenance_schedules : "has"
    assets ||--o{ asset_maintenance_history : "logs"
    sites ||--o{ work_orders : "raises"
    work_orders ||--o{ quotes : "generates"
    quotes ||--o{ purchase_orders : "authorises"
    purchase_orders ||--o{ invoices : "bills"
    sites ||--o{ compliance_obligations : "requires"
    compliance_obligations ||--o{ compliance_certificates : "evidenced by"
    organisations ||--o{ documents : "stores"
    organisations ||--o{ audit_logs : "records"
    organisations ||--o{ ai_interactions : "tracks"
```

---

## 3. Core PostgreSQL Schema (DDL)

### 3.1 Tenancy, Identity & Contracts

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Organisations (Clients, Suppliers, Internal TAFM)
CREATE TABLE organisations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    org_type        TEXT NOT NULL CHECK (org_type IN ('CLIENT', 'SUPPLIER', 'INTERNAL')),
    company_reg_no  TEXT,
    vat_number      TEXT,
    status          TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'ARCHIVED')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Users (Mirrors auth.users in Supabase)
CREATE TABLE user_profiles (
    id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email           TEXT NOT NULL UNIQUE,
    full_name       TEXT NOT NULL,
    phone           TEXT,
    job_title       TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Users & Permissions (Multi-org RBAC + optional site-level scoping)
CREATE TABLE organisation_memberships (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    role            TEXT NOT NULL CHECK (role IN ('CLIENT_ADMIN', 'CLIENT_MANAGER', 'CLIENT_VIEWER', 'SUPPLIER_DISPATCH', 'ENGINEER', 'TAFM_ADMIN')),
    scoped_site_ids UUID[] DEFAULT NULL, -- NULL = full org portfolio; array = restricted site IDs
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organisation_id, user_id)
);

-- 4. Client Accounts (Commercial billing / managing agent entities)
CREATE TABLE client_accounts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    account_code    TEXT NOT NULL UNIQUE,
    account_name    TEXT NOT NULL,
    billing_email   TEXT NOT NULL,
    payment_terms_days INT NOT NULL DEFAULT 30,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Contracts
CREATE TABLE contracts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    client_account_id UUID NOT NULL REFERENCES client_accounts(id) ON DELETE RESTRICT,
    contract_ref    TEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE,
    sla_p1_minutes  INT NOT NULL DEFAULT 240,
    sla_p2_minutes  INT NOT NULL DEFAULT 1440,
    sla_p3_minutes  INT NOT NULL DEFAULT 7200,
    annual_value_gbp NUMERIC(12,2),
    status          TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('DRAFT', 'ACTIVE', 'EXPIRED', 'TERMINATED')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 3.2 Property Portfolios, Sites, Zones & Assets

```sql
-- 6. Property Portfolios
CREATE TABLE portfolios (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    region          TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Sites & Buildings
CREATE TABLE sites (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    portfolio_id    UUID REFERENCES portfolios(id) ON DELETE SET NULL,
    contract_id     UUID REFERENCES contracts(id) ON DELETE SET NULL,
    site_code       TEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    address_line1   TEXT NOT NULL,
    city            TEXT NOT NULL,
    region          TEXT NOT NULL,
    postcode        TEXT NOT NULL,
    site_type       TEXT NOT NULL,
    gia_sq_ft       INT CHECK (gia_sq_ft >= 0),
    epc_rating      TEXT,
    health_status   TEXT NOT NULL DEFAULT 'OPERATIONAL' CHECK (health_status IN ('OPERATIONAL', 'ATTENTION_REQUIRED', 'CRITICAL_ALERT')),
    site_lead_id    UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    data_origin     TEXT NOT NULL DEFAULT 'PRODUCTION_VERIFIED',
    archived_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Building Zones & Locations
CREATE TABLE building_zones (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    zone_code       TEXT NOT NULL,
    name            TEXT NOT NULL,
    floor_level     TEXT,
    access_notes    TEXT,
    UNIQUE (site_id, zone_code)
);

-- 9. Assets & Equipment (SFG20 Mapped)
CREATE TABLE assets (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    zone_id         UUID REFERENCES building_zones(id) ON DELETE SET NULL,
    asset_tag       TEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    category        TEXT NOT NULL,
    sfg20_code      TEXT,
    manufacturer    TEXT,
    model           TEXT,
    serial_number   TEXT,
    condition_grade TEXT CHECK (condition_grade IN ('A', 'B', 'C', 'D')),
    install_year    INT,
    replacement_year INT,
    data_origin     TEXT NOT NULL DEFAULT 'PRODUCTION_VERIFIED',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. Planned Maintenance Schedules (52-Week PPM)
CREATE TABLE maintenance_schedules (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    asset_id        UUID REFERENCES assets(id) ON DELETE CASCADE,
    sfg20_task_code TEXT NOT NULL,
    frequency       TEXT NOT NULL CHECK (frequency IN ('MONTHLY', 'QUARTERLY', 'SEMI_ANNUAL', 'ANNUAL', 'FIVE_YEAR')),
    next_due_date   DATE NOT NULL,
    assigned_trade  TEXT NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. Asset Maintenance Histories
CREATE TABLE asset_maintenance_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    asset_id        UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    work_order_id   UUID, -- FK added after work_orders
    service_date    DATE NOT NULL,
    summary         TEXT NOT NULL,
    engineer_name   TEXT NOT NULL,
    condition_after TEXT CHECK (condition_after IN ('A', 'B', 'C', 'D')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 3.3 Operations, Engineers, Suppliers & Compliance

```sql
-- 12. Engineers & Operatives
CREATE TABLE engineers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    full_name       TEXT NOT NULL,
    primary_trade   TEXT NOT NULL,
    accreditations  TEXT[] NOT NULL DEFAULT '{}', -- e.g., {'NICEIC', 'F-GAS', 'GAS_SAFE'}
    home_region     TEXT NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT true
);

-- 13. Suppliers & Subcontractors
CREATE TABLE suppliers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    company_name    TEXT NOT NULL,
    primary_trade   TEXT NOT NULL,
    compliance_verified BOOLEAN NOT NULL DEFAULT false,
    insurance_expiry DATE,
    status          TEXT NOT NULL DEFAULT 'APPROVED' CHECK (status IN ('PENDING', 'APPROVED', 'SUSPENDED'))
);

-- 14. Work Orders (Reactive & PPM)
CREATE TABLE work_orders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    zone_id         UUID REFERENCES building_zones(id) ON DELETE SET NULL,
    asset_id        UUID REFERENCES assets(id) ON DELETE SET NULL,
    wo_number       TEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL,
    description     TEXT NOT NULL,
    trade           TEXT NOT NULL,
    priority        TEXT NOT NULL CHECK (priority IN ('P1_EMERGENCY', 'P2_URGENT', 'P3_ROUTINE', 'P4_PLANNED')),
    status          TEXT NOT NULL DEFAULT 'LOGGED' CHECK (status IN ('LOGGED', 'DISPATCHED', 'IN_PROGRESS', 'AWAITING_ACCESS', 'AWAITING_APPROVAL', 'COMPLETED', 'CANCELLED')),
    sla_due_at      TIMESTAMPTZ NOT NULL,
    assigned_engineer_id UUID REFERENCES engineers(id) ON DELETE SET NULL,
    assigned_supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
    reported_by_id  UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    access_notes    TEXT,
    data_origin     TEXT NOT NULL DEFAULT 'USER_SUBMITTED',
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE asset_maintenance_history
    ADD CONSTRAINT fk_amh_work_order FOREIGN KEY (work_order_id) REFERENCES work_orders(id) ON DELETE SET NULL;

-- 15. Compliance Requirements
CREATE TABLE compliance_obligations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    regulation      TEXT NOT NULL,
    title           TEXT NOT NULL,
    category        TEXT NOT NULL,
    status          TEXT NOT NULL CHECK (status IN ('COMPLIANT', 'DUE_SOON', 'OVERDUE')),
    last_completed_at DATE,
    next_due_at     DATE NOT NULL,
    responsible_party TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 16. Certificates & Inspection Records
CREATE TABLE compliance_certificates (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    obligation_id   UUID NOT NULL REFERENCES compliance_obligations(id) ON DELETE CASCADE,
    certificate_ref TEXT NOT NULL,
    issued_at       DATE NOT NULL,
    expires_at      DATE NOT NULL,
    storage_path    TEXT NOT NULL,
    verified_by     TEXT NOT NULL,
    data_origin     TEXT NOT NULL DEFAULT 'THIRD_PARTY_VERIFIED',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 3.4 Commercial, Documents, Communications, AI & Audit

```sql
-- 17. Quotations & Approvals
CREATE TABLE quotes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    work_order_id   UUID REFERENCES work_orders(id) ON DELETE SET NULL,
    quote_number    TEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL,
    scope_summary   TEXT NOT NULL,
    trade           TEXT NOT NULL,
    amount_gbp      NUMERIC(12,2) NOT NULL CHECK (amount_gbp >= 0),
    status          TEXT NOT NULL DEFAULT 'PENDING_APPROVAL' CHECK (status IN ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'QUERIED', 'REJECTED')),
    issued_at       DATE NOT NULL,
    valid_until     DATE NOT NULL,
    actioned_by_id  UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    actioned_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 18. Purchase Orders
CREATE TABLE purchase_orders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    quote_id        UUID REFERENCES quotes(id) ON DELETE SET NULL,
    supplier_id     UUID REFERENCES suppliers(id) ON DELETE SET NULL,
    po_number       TEXT NOT NULL UNIQUE,
    amount_gbp      NUMERIC(12,2) NOT NULL CHECK (amount_gbp >= 0),
    status          TEXT NOT NULL DEFAULT 'ISSUED' CHECK (status IN ('ISSUED', 'ACCEPTED', 'INVOICED', 'CLOSED')),
    issued_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 19. Invoices
CREATE TABLE invoices (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    purchase_order_id UUID REFERENCES purchase_orders(id) ON DELETE SET NULL,
    invoice_number  TEXT NOT NULL UNIQUE,
    net_gbp         NUMERIC(12,2) NOT NULL,
    vat_gbp         NUMERIC(12,2) NOT NULL,
    gross_gbp       NUMERIC(12,2) NOT NULL,
    status          TEXT NOT NULL DEFAULT 'ISSUED' CHECK (status IN ('ISSUED', 'APPROVED', 'PAID', 'DISPUTED')),
    due_date        DATE NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 20. Communications
CREATE TABLE communications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    entity_type     TEXT NOT NULL, -- 'WORK_ORDER' | 'QUOTE' | 'COMPLIANCE'
    entity_id       UUID NOT NULL,
    sender_id       UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    channel         TEXT NOT NULL CHECK (channel IN ('PORTAL', 'EMAIL', 'SYSTEM')),
    body            TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 21. Documents & Evidence
CREATE TABLE documents (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id         UUID REFERENCES sites(id) ON DELETE CASCADE,
    entity_type     TEXT NOT NULL,
    entity_id       UUID NOT NULL,
    filename        TEXT NOT NULL,
    mime_type       TEXT NOT NULL,
    size_bytes      BIGINT NOT NULL,
    storage_path    TEXT NOT NULL,
    uploaded_by_id  UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 22. AI Activity & Recommendations
CREATE TABLE ai_interactions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    feature         TEXT NOT NULL CHECK (feature IN ('COPILOT', 'FAULT_TRIAGE', 'ASSET_SCANNER')),
    model_used      TEXT NOT NULL, -- e.g. 'gemini-2.0-flash' or 'tafm-portfolio-engine'
    prompt_summary  TEXT NOT NULL,
    response_json   JSONB NOT NULL,
    data_origin     TEXT NOT NULL DEFAULT 'AI_GENERATED',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 23. Complete Audit History (Append-Only)
CREATE TABLE audit_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    actor_id        UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    action          TEXT NOT NULL, -- e.g. 'QUOTE_APPROVED', 'WORK_ORDER_CREATED'
    entity_type     TEXT NOT NULL,
    entity_id       UUID NOT NULL,
    metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address      INET,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

## 4. Indexing & RLS Strategy

- **Composite Tenant Indexes:** Create `(organisation_id, status)` and `(organisation_id, site_id)` indexes on `work_orders`, `compliance_obligations`, `assets`, `quotes`, and `(organisation_id, created_at DESC)` on `audit_logs` and `ai_interactions`.
- **RLS Enforcement:** Enable `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on all 23 tables. Policies check `EXISTS (SELECT 1 FROM organisation_memberships m WHERE m.user_id = auth.uid() AND m.organisation_id = <table>.organisation_id AND m.is_active = true)` and enforce `scoped_site_ids` when non-null.
