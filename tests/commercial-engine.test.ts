import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuoteTotals,
  checkApprovalAuthority,
  computeFinancialIntelligence,
  validateQuoteTransition,
} from '../src/server/commercial/commercial-engine.ts';

describe('TAFM Directive 017 — Commercial Management Engine Tests', () => {
  it('1. Calculates quotation labour, materials, subcontractor, margin, VAT, and gross accurately', () => {
    const res = calculateQuoteTotals({
      labourCostGbp: 500,
      materialCostGbp: 300,
      subcontractorCostGbp: 200,
      marginPct: 15,
      vatRatePct: 20,
    });
    assert.equal(res.baseCostGbp, 1000);
    assert.equal(res.marginAmountGbp, 150);
    assert.equal(res.netAmountGbp, 1150);
    assert.equal(res.vatAmountGbp, 230);
    assert.equal(res.grossAmountGbp, 1380);
  });

  it('2. Enforces 7-stage quotation workflow transitions', () => {
    assert.equal(validateQuoteTransition('DRAFT', 'SUBMITTED').allowed, true);
    assert.equal(validateQuoteTransition('CLIENT_REVIEW', 'QUERIED').allowed, true);
    assert.equal(validateQuoteTransition('APPROVED', 'CONVERTED').allowed, true);
    assert.equal(validateQuoteTransition('REJECTED', 'APPROVED').allowed, false);
  });

  it('3. Enforces configurable approval thresholds and role authority', () => {
    assert.equal(
      checkApprovalAuthority({ role: 'CLIENT_ADMIN', amountGbp: 4500, configuredLimitGbp: 5000 }).authorised,
      true
    );
    assert.equal(
      checkApprovalAuthority({ role: 'CLIENT_ADMIN', amountGbp: 6500, configuredLimitGbp: 5000 }).authorised,
      false
    );
    assert.equal(
      checkApprovalAuthority({ role: 'CLIENT_USER', amountGbp: 100 }).authorised,
      false
    );
    assert.equal(
      checkApprovalAuthority({ role: 'TAFM_ADMIN', amountGbp: 50000 }).authorised,
      true
    );
  });

  it('4. Computes financial intelligence strictly from validated source records', () => {
    const fi = computeFinancialIntelligence({
      contracts: [{ annualValueGbp: 120000, budgetGbp: 100000 }],
      workOrders: [
        { siteId: 's1', priority: 'P1_EMERGENCY', labourCostGbp: 1200, materialCostGbp: 800 },
        { siteId: 's1', priority: 'P4_PLANNED', labourCostGbp: 500, materialCostGbp: 500 },
      ],
      purchaseOrders: [{ siteId: 's1', committedGbp: 4000 }],
      invoices: [{ siteId: 's1', supplierOrgId: 'sup1', netGbp: 3000, paymentStatus: 'ISSUED' }],
      quotes: [{ status: 'CLIENT_REVIEW', netAmountGbp: 2500 }],
      sites: [
        { id: 's1', name: 'Site One', floorAreaSqFt: 10000 },
        { id: 's2', name: 'Site Two (No GIA)', floorAreaSqFt: 0 },
      ],
    });

    assert.equal(fi.contractRevenueGbp, 120000);
    assert.equal(fi.reactiveCostsGbp, 2000);
    assert.equal(fi.ppmCostsGbp, 1000);
    assert.equal(fi.supplierExpenditureGbp, 3000);
    assert.equal(fi.operatingExpenditureGbp, 6000);
    assert.equal(fi.contractProfitabilityGbp, 114000);
    assert.equal(fi.outstandingQuotationsGbp, 2500);
    assert.equal(fi.costBySite[0].costPerSqFtGbp, 0.6);
    assert.equal(fi.costBySite[1].costPerSqFtGbp, null);
  });
});
