import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExecutiveCsvReport,
  computeExecutiveKpis,
} from '../src/server/clients/executive-intelligence.ts';

describe('TAFM Directive 019 — Client Experience & Executive Intelligence Tests', () => {
  it('1. Calculates all 10 executive KPIs accurately from authorised source records', () => {
    const kpis = computeExecutiveKpis({
      period: '90D',
      sites: [
        { complianceScore: 100, slaAdherence: 98, ytdReactiveSpendGbp: 5000, ytdCapexSpendGbp: 2000 },
        { complianceScore: 80, slaAdherence: 94, ytdReactiveSpendGbp: 3000, ytdCapexSpendGbp: 1000 },
      ],
      workOrders: [
        { priority: 'P1_EMERGENCY', status: 'IN_PROGRESS' },
        { priority: 'P2_URGENT', status: 'ASSIGNED' },
        { priority: 'P3_ROUTINE', status: 'COMPLETED' },
      ],
      complianceItems: [
        { status: 'COMPLIANT' },
        { status: 'COMPLIANT' },
        { status: 'OVERDUE' },
        { status: 'DUE_SOON' },
      ],
      ppmTasks: [
        { status: 'Completed' },
        { status: 'Scheduled' },
        { status: 'Due Soon' },
      ],
      quotes: [
        { status: 'PENDING_APPROVAL', amountGbp: 1500 },
        { status: 'APPROVED', amountGbp: 3000 },
      ],
    });

    assert.equal(kpis.reportingPeriodLabel, 'Current Quarter (90 Days)');
    assert.equal(kpis.totalProperties, 2);
    assert.equal(kpis.openWorkOrders, 2);
    assert.equal(kpis.criticalIncidents, 1);
    assert.equal(kpis.slaPerformancePct, 96);
    assert.equal(kpis.compliancePositionPct, 50);
    assert.equal(kpis.ppmCompletionPct, 67);
    assert.equal(kpis.outstandingApprovalsCount, 1);
    assert.equal(kpis.outstandingApprovalsGbp, 1500);
    assert.equal(kpis.maintenanceExpenditureGbp, 11000);
    assert.equal(kpis.upcomingRenewalsCount, 2);
  });

  it('2. Generates properly escaped CSV executive reports with metadata header', () => {
    const csv = buildExecutiveCsvReport({
      reportType: 'COMPLIANCE',
      cadence: 'MONTHLY',
      orgName: 'Meridian Estates, Ltd',
      headers: ['Site', 'Requirement', 'Status'],
      rows: [['Bishopsgate House', 'EICR "5-Year"', 'COMPLIANT']],
    });

    assert.equal(csv.includes('TAFM Executive Report,COMPLIANCE'), true);
    assert.equal(csv.includes('"Meridian Estates, Ltd"'), true);
    assert.equal(csv.includes('"EICR ""5-Year"""'), true);
  });
});
