-- ============================================================================
-- TAFM PROPERTY, ESTATE & ASSET INTELLIGENCE MIGRATION (002)
-- ============================================================================
-- Directive 014: Extends sites, zones, assets, service history, and telemetry
-- streams with strict multi-tenant RLS and explicit telemetry provenance.
-- ============================================================================

-- 1. Extend sites with full architectural, occupancy & contract metadata
ALTER TABLE sites
    ADD COLUMN IF NOT EXISTS building_type TEXT NOT NULL DEFAULT 'Commercial Office'
        CHECK (building_type IN (
            'Commercial Office',
            'Retail Premises',
            'Industrial Facility',
            'Warehouse & Distribution',
            'Education Facility',
            'Healthcare Property',
            'Hospitality',
            'Residential Block',
            'Mixed-Use Development'
        )),
    ADD COLUMN IF NOT EXISTS latitude NUMERIC(9,6),
    ADD COLUMN IF NOT EXISTS longitude NUMERIC(9,6),
    ADD COLUMN IF NOT EXISTS floor_area_sq_ft INT CHECK (floor_area_sq_ft >= 0),
    ADD COLUMN IF NOT EXISTS floors_count INT CHECK (floors_count >= 1),
    ADD COLUMN IF NOT EXISTS occupancy_count INT CHECK (occupancy_count >= 0),
    ADD COLUMN IF NOT EXISTS operating_hours TEXT,
    ADD COLUMN IF NOT EXISTS access_arrangements TEXT,
    ADD COLUMN IF NOT EXISTS responsible_contacts JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS contract_ref TEXT;

-- 2. Floors, Zones & Plant Rooms
CREATE TABLE IF NOT EXISTS site_zones (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id             UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    zone_code           TEXT NOT NULL,
    name                TEXT NOT NULL,
    floor_level         TEXT NOT NULL,
    is_plant_room       BOOLEAN NOT NULL DEFAULT false,
    access_restricted   BOOLEAN NOT NULL DEFAULT false,
    floor_plan_x        NUMERIC(5,2), -- Percentage X on floor diagram (0-100)
    floor_plan_y        NUMERIC(5,2), -- Percentage Y on floor diagram (0-100)
    notes               TEXT,
    UNIQUE (site_id, zone_code)
);

-- 3. Extend assets with full lifecycle, warranty, criticality & CapEx fields
ALTER TABLE assets
    ADD COLUMN IF NOT EXISTS zone_id UUID REFERENCES site_zones(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS qr_code TEXT,
    ADD COLUMN IF NOT EXISTS installation_date DATE,
    ADD COLUMN IF NOT EXISTS warranty_expiry DATE,
    ADD COLUMN IF NOT EXISTS expected_lifecycle_years INT CHECK (expected_lifecycle_years > 0),
    ADD COLUMN IF NOT EXISTS criticality TEXT NOT NULL DEFAULT 'MEDIUM'
        CHECK (criticality IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
    ADD COLUMN IF NOT EXISTS lifecycle_stage TEXT NOT NULL DEFAULT 'OPERATION'
        CHECK (lifecycle_stage IN (
            'INSTALLATION',
            'COMMISSIONING',
            'OPERATION',
            'MAINTENANCE',
            'INSPECTION',
            'REPAIR',
            'REPLACEMENT',
            'DECOMMISSIONING'
        )),
    ADD COLUMN IF NOT EXISTS replacement_cost_gbp NUMERIC(12,2),
    ADD COLUMN IF NOT EXISTS annual_maintenance_spend_gbp NUMERIC(12,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS maintenance_requirements TEXT;

-- 4. Asset Service History
CREATE TABLE IF NOT EXISTS asset_service_history (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    asset_id            UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    work_order_id       UUID REFERENCES work_orders(id) ON DELETE SET NULL,
    service_date        DATE NOT NULL,
    service_type        TEXT NOT NULL, -- 'PPM' | 'REACTIVE' | 'INSPECTION' | 'COMMISSIONING'
    engineer_name       TEXT NOT NULL,
    summary             TEXT NOT NULL,
    cost_gbp            NUMERIC(10,2) DEFAULT 0,
    condition_recorded  TEXT CHECK (condition_recorded IN ('A', 'B', 'C', 'D')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Building Telemetry Streams (Explicit Provenance: CONNECTED | SIMULATED | STALE | UNAVAILABLE)
CREATE TABLE IF NOT EXISTS building_telemetry_streams (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id     UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    site_id             UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    stream_type         TEXT NOT NULL CHECK (stream_type IN (
        'BMS',
        'IOT_SENSOR',
        'ENERGY_METER',
        'HVAC',
        'ENVIRONMENTAL',
        'WATER_TEMP',
        'EQUIPMENT'
    )),
    label               TEXT NOT NULL,
    connection_status   TEXT NOT NULL CHECK (connection_status IN ('CONNECTED', 'SIMULATED', 'STALE', 'UNAVAILABLE')),
    reading_value       TEXT,
    unit                TEXT,
    provider_name       TEXT,
    last_ping_at        TIMESTAMPTZ,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE site_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_service_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE building_telemetry_streams ENABLE ROW LEVEL SECURITY;

CREATE POLICY site_zones_isolation ON site_zones
    FOR ALL USING (auth_has_site_access(organisation_id, site_id));

CREATE POLICY asset_history_isolation ON asset_service_history
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY telemetry_isolation ON building_telemetry_streams
    FOR ALL USING (auth_has_site_access(organisation_id, site_id));
