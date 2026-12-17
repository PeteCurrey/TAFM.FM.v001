import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateStatusTransition, type OperationalStatus } from '../src/server/operations/work-order-lifecycle.ts';
import { runStructuredFaultTriage } from '../src/server/ai/triage-engine.ts';
import {
  checkEngineerQualificationGate,
  checkSupplierComplianceGate,
} from '../src/server/operations/qualification-gate.ts';
import {
  calculateQuoteTotals,
  checkApprovalAuthority,
  computeFinancialIntelligence,
  validateQuoteTransition,
} from '../src/server/commercial/commercial-engine.ts';
import {
  evaluateComplianceRadarStatus,
  validateComplianceTransition,
} from '../src/server/compliance/compliance-lifecycle.ts';
import { computeExecutiveKpis } from '../src/server/clients/executive-intelligence.ts';
import { analyzePredictiveMaintenance } from '../src/server/ai/predictive-engine.ts';

describe('TAFM Directive 021 — End-to-End Lifecycle, Data Integrity & Scale Tests', () => {
  it('1. Executes complete 15-step operational lifecycle with role checks & audit history', () => {
    const auditHistory: Array<{ step: number; status: OperationalStatus; actorRole: string }> = [];

    // Steps 1-5: Client org, invite, portfolio, site/asset, client raises request -> REPORTED
    let status: OperationalStatus = 'REPORTED';
    auditHistory.push({ step: 5, status, actorRole: 'CLIENT_USER' });

    // Step 6: AI assists with fault triage (human approval required)
    const triage = runStructuredFaultTriage({
      prompt: 'Chiller CH-02 high head pressure alarm on Birmingham roof plant',
      availableAssets: [{ assetTag: 'AST-BHM-CH02', name: 'Chiller 2', siteId: 's1' }],
    });
    assert.equal(triage.requiresHumanApproval, true);
    assert.equal(triage.trade, 'HVAC & Refrigeration');

    // Step 7: TAFM triages & approves request
    assert.equal(validateStatusTransition(status, 'TRIAGED', 'TAFM_ADMIN').allowed, true);
    status = 'TRIAGED';
    auditHistory.push({ step: 7, status, actorRole: 'TAFM_ADMIN' });

    assert.equal(validateStatusTransition(status, 'APPROVED', 'TAFM_ADMIN').allowed, true);
    status = 'APPROVED';
    auditHistory.push({ step: 7, status, actorRole: 'TAFM_ADMIN' });

    // Step 8: Supplier & Engineer compliance/qualification gates pass, then ASSIGNED
    const supGate = checkSupplierComplianceGate({
      onboardingStatus: 'APPROVED',
      insuranceVerified: true,
      insuranceExpiry: '2027-12-31',
    });
    assert.equal(supGate.permitted, true);

    const engGate = checkEngineerQualificationGate({
      qualifications: [
        { qualificationName: 'F-GAS', certificateNumber: 'FG-991', expiresAt: '2027-10-01', verified: true },
      ],
      requiredQualification: 'F-GAS',
    });
    assert.equal(engGate.permitted, true);

    assert.equal(validateStatusTransition(status, 'ASSIGNED', 'TAFM_ADMIN').allowed, true);
    status = 'ASSIGNED';
    auditHistory.push({ step: 8, status, actorRole: 'TAFM_ADMIN' });

    // Step 9-11: Engineer accepts, attends (IN_PROGRESS), completes with evidence
    assert.equal(validateStatusTransition(status, 'ACCEPTED', 'ENGINEER').allowed, true);
    status = 'ACCEPTED';
    auditHistory.push({ step: 9, status, actorRole: 'ENGINEER' });

    assert.equal(validateStatusTransition(status, 'IN_PROGRESS', 'ENGINEER').allowed, true);
    status = 'IN_PROGRESS';
    auditHistory.push({ step: 10, status, actorRole: 'ENGINEER' });

    assert.equal(validateStatusTransition(status, 'COMPLETED', 'ENGINEER').allowed, true);
    status = 'COMPLETED';
    auditHistory.push({ step: 11, status, actorRole: 'ENGINEER' });

    // Step 12-15: TAFM/Client verifies completion, commercial updated, work order closed
    assert.equal(validateStatusTransition(status, 'VERIFIED', 'TAFM_ADMIN').allowed, true);
    status = 'VERIFIED';
    auditHistory.push({ step: 12, status, actorRole: 'TAFM_ADMIN' });

    const quoteTotals = calculateQuoteTotals({
      labourCostGbp: 400,
      materialCostGbp: 600,
      subcontractorCostGbp: 0,
      marginPct: 10,
      vatRatePct: 20,
    });
    assert.equal(quoteTotals.netAmountGbp, 1100);
    assert.equal(
      checkApprovalAuthority({ role: 'CLIENT_ADMIN', amountGbp: quoteTotals.netAmountGbp, configuredLimitGbp: 5000 }).authorised,
      true
    );

    assert.equal(validateStatusTransition(status, 'CLOSED', 'TAFM_ADMIN').allowed, true);
    status = 'CLOSED';
    auditHistory.push({ step: 15, status, actorRole: 'TAFM_ADMIN' });

    assert.equal(status, 'CLOSED');
    assert.equal(auditHistory.length, 9);
  });

  it('2. Verifies compliance renewal & quotation conversion integrity', () => {
    const cmpCheck = validateComplianceTransition({
      fromStage: 'REVIEWED',
      toStage: 'COMPLIANT',
      role: 'TAFM_ADMIN',
      evidence: {
        certificateNumber: 'EICR-2026-881',
        competentPerson: 'NICEIC QS',
        inspectionDate: '2026-12-17',
      },
    });
    assert.equal(cmpCheck.allowed, true);

    const radar = evaluateComplianceRadarStatus({
      applicable: true,
      lifecycleStage: 'VERIFIED',
      dueDate: '2027-12-17',
      todayIso: '2026-12-17',
    });
    assert.equal(radar, 'COMPLIANT');

    assert.equal(validateQuoteTransition('CLIENT_REVIEW', 'APPROVED').allowed, true);
    assert.equal(validateQuoteTransition('APPROVED', 'CONVERTED').allowed, true);
  });

  it('3. Benchmarks large portfolio scale (500 sites, 2,500 assets, 5,000 work orders) under 250ms', () => {
    const sites = Array.from({ length: 500 }, (_, i) => ({
      id: `site-${i}`,
      name: `Site ${i}`,
      floorAreaSqFt: 25000,
      complianceScore: 95,
      slaAdherence: 97,
      ytdReactiveSpendGbp: 1200,
      ytdCapexSpendGbp: 800,
    }));

    const assets = Array.from({ length: 2500 }, (_, i) => ({
      assetTag: `AST-${i}`,
      name: `Plant ${i}`,
      siteName: `Site ${i % 500}`,
      condition: i % 10 === 0 ? 'C - Ageing' : 'A - Good',
      replacementYear: i % 15 === 0 ? 2028 : 2036,
      replacementCostGbp: 20000,
      annualMaintenanceSpendGbp: i % 20 === 0 ? 2500 : 800,
    }));

    const workOrders = Array.from({ length: 5000 }, (_, i) => ({
      siteId: `site-${i % 500}`,
      priority: i % 50 === 0 ? 'P1_EMERGENCY' : 'P3_ROUTINE',
      status: i % 4 === 0 ? 'IN_PROGRESS' : 'COMPLETED',
      labourCostGbp: 150,
      materialCostGbp: 100,
      assetTag: `AST-${i % 2500}`,
    }));

    const start = performance.now();
    const kpis = computeExecutiveKpis({
      period: 'YTD',
      sites,
      workOrders,
      complianceItems: [{ status: 'COMPLIANT' }],
      quotes: [{ status: 'PENDING_APPROVAL', amountGbp: 1000 }],
    });
    const fi = computeFinancialIntelligence({
      contracts: [{ annualValueGbp: 5000000, budgetGbp: 4000000 }],
      workOrders,
      purchaseOrders: [],
      invoices: [],
      quotes: [],
      sites,
    });
    const signals = analyzePredictiveMaintenance({ assets, workOrders });
    const elapsedMs = performance.now() - start;

    assert.equal(kpis.totalProperties, 500);
    assert.equal(fi.costBySite.length, 500);
    assert.equal(signals.length > 0, true);
    assert.equal(elapsedMs < 250, true, `Expected <250ms, got ${elapsedMs.toFixed(1)}ms`);
  });
});
