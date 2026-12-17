import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePredictiveMaintenance,
  filterRecordsForContext,
} from '../src/server/ai/predictive-engine.ts';
import { runStructuredFaultTriage } from '../src/server/ai/triage-engine.ts';
import { invokeAiProvider } from '../src/server/ai/provider-client.ts';
import type { AuthContext } from '../src/server/security/rbac.ts';

const orgAClient: AuthContext = {
  userId: 'u-a',
  email: 'a@orga.co.uk',
  fullName: 'User A',
  organisationId: 'org-a',
  organisationName: 'Org A',
  orgType: 'CLIENT',
  role: 'CLIENT_USER',
  scopedSiteIds: ['site-a1'],
  isActive: true,
  isDemo: false,
  tokenVersion: 1,
};

describe('TAFM Directive 018 — AI Estate Intelligence Tests', () => {
  it('1. Never leaks another organisation records or unscoped sites into AI retrieval context', () => {
    const records = [
      { id: '1', organisationId: 'org-a', siteId: 'site-a1', title: 'Org A Scoped Site' },
      { id: '2', organisationId: 'org-a', siteId: 'site-a2', title: 'Org A Unscoped Site' },
      { id: '3', organisationId: 'org-b', siteId: 'site-b1', title: 'Org B Confidential' },
    ];

    const filtered = filterRecordsForContext(orgAClient, records);
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].id, '1');
  });

  it('2. Predictive maintenance distinguishes STATISTICAL_PREDICTION from VERIFIED_FACT', () => {
    const signals = analyzePredictiveMaintenance({
      assets: [
        {
          id: 'a1',
          assetTag: 'AST-CH01',
          siteId: 's1',
          siteName: 'Site 1',
          name: 'Chiller 1',
          condition: 'C - Ageing',
          replacementYear: 2028,
          replacementCostGbp: 50000,
          annualMaintenanceSpendGbp: 6000,
        },
      ],
      workOrders: [
        { id: 'w1', number: 'WO-1', siteId: 's1', siteName: 'Site 1', title: 'Trip', priority: 'P1_EMERGENCY', status: 'OPEN', slaRemaining: '2h', assetTag: 'AST-CH01' },
        { id: 'w2', number: 'WO-2', siteId: 's1', siteName: 'Site 1', title: 'Leak', priority: 'P2_URGENT', status: 'OPEN', slaRemaining: '8h', assetTag: 'AST-CH01' },
      ],
    });

    assert.equal(signals.some((s) => s.classification === 'VERIFIED_FACT' && s.signalType === 'AGEING_CONDITION'), true);
    assert.equal(signals.some((s) => s.classification === 'STATISTICAL_PREDICTION' && s.signalType === 'REPEATED_FAILURE'), true);
    assert.equal(signals.some((s) => s.classification === 'STATISTICAL_PREDICTION' && s.signalType === 'HIGH_MAINTENANCE_SPEND'), true);
  });

  it('3. Fault triage flags uncertainty on incomplete input and enforces human approval on safety hazards', () => {
    const vague = runStructuredFaultTriage({ prompt: 'door broken' });
    assert.equal(vague.uncertaintyFlag, true);
    assert.equal(vague.requiresHumanApproval, true);

    const gasHazard = runStructuredFaultTriage({
      prompt: 'Strong smell of gas in boiler room B1',
    });
    assert.equal(gasHazard.priority, 'P1_EMERGENCY');
    assert.equal(gasHazard.safetyConcerns.length > 0, true);
    assert.equal(gasHazard.requiresHumanApproval, true);
  });

  it('4. Explicitly labels unavailable AI service instead of disguising fallback as live LLM', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const res = await invokeAiProvider({
      systemPrompt: 'Test',
      userPrompt: 'Hello',
      promptVersion: 'test-v1',
    });
    if (prevKey) process.env.GEMINI_API_KEY = prevKey;

    assert.equal(res.provider, 'UNAVAILABLE');
    assert.equal(res.providerStatus, 'UNAVAILABLE');
    assert.equal(res.text, null);
  });
});
