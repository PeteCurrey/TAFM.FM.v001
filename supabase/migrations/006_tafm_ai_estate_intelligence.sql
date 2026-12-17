-- ============================================================================
-- TAFM AI ESTATE INTELLIGENCE MIGRATION (006)
-- ============================================================================
-- Directive 018: Provider-abstracted AI logging, usage tracking, prompt/model
-- versioning, and human-confirmed AI draft actions with strict tenant RLS.
-- ============================================================================

CREATE TABLE IF NOT EXISTS ai_interaction_logs (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id         UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    user_id                 UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    feature                 TEXT NOT NULL CHECK (feature IN (
        'COPILOT',
        'FAULT_TRIAGE',
        'PREDICTIVE',
        'COMPLIANCE_DOC',
        'REPORT',
        'ACTION_DRAFT'
    )),
    provider                TEXT NOT NULL CHECK (provider IN ('GEMINI', 'OPENAI', 'ANTHROPIC', 'UNAVAILABLE')),
    model_version           TEXT NOT NULL,
    prompt_version          TEXT NOT NULL,
    prompt_text             TEXT NOT NULL,
    response_json           JSONB NOT NULL DEFAULT '{}'::jsonb,
    citations_json          JSONB NOT NULL DEFAULT '[]'::jsonb,
    tokens_used             INT NOT NULL DEFAULT 0,
    requires_human_approval BOOLEAN NOT NULL DEFAULT false,
    approved_by_id          UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    approved_at             TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_draft_actions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id         UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    created_by_id           UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    action_type             TEXT NOT NULL CHECK (action_type IN (
        'DRAFT_WORK_ORDER',
        'SUPPLIER_INSTRUCTION',
        'CLIENT_UPDATE',
        'REMEDIAL_PROPOSAL',
        'COMPLIANCE_REMINDER',
        'MONTHLY_REPORT'
    )),
    title                   TEXT NOT NULL,
    payload_json            JSONB NOT NULL DEFAULT '{}'::jsonb,
    status                  TEXT NOT NULL DEFAULT 'PENDING_CONFIRMATION'
        CHECK (status IN ('PENDING_CONFIRMATION', 'CONFIRMED', 'DISCARDED')),
    confirmed_by_id         UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    confirmed_at            TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE ai_interaction_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_draft_actions    ENABLE ROW LEVEL SECURITY;

CREATE POLICY ai_logs_isolation ON ai_interaction_logs
    FOR ALL USING (auth_has_org_access(organisation_id));

CREATE POLICY ai_drafts_isolation ON ai_draft_actions
    FOR ALL USING (auth_has_org_access(organisation_id));
