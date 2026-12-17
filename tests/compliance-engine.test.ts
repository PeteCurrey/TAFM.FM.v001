import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateComplianceRadarStatus,
  validateComplianceTransition,
} from '../src/server/compliance/compliance-lifecycle.ts';

describe('TAFM Directive 016 — Compliance & Assurance Engine Tests', () => {
  it('1. Enforces traceable evidence before marking COMPLIANT or VERIFIED', () => {
    const missingEvidence = validateComplianceTransition({
      fromStage: 'REVIEWED',
      toStage: 'COMPLIANT',
      role: 'TAFM_ADMIN',
      evidence: { certificateNumber: '', competentPerson: 'J. Smith', inspectionDate: '2026-12-15' },
    });
    assert.equal(missingEvidence.allowed, false);

    const validCompliant = validateComplianceTransition({
      fromStage: 'REVIEWED',
      toStage: 'COMPLIANT',
      role: 'TAFM_ADMIN',
      evidence: {
        certificateNumber: 'EICR-2026-0091',
        competentPerson: 'J. Smith (NICEIC)',
        inspectionDate: '2026-12-15',
      },
    });
    assert.equal(validCompliant.allowed, true);
  });

  it('2. Prevents AI from independently certifying compliance or verifying records', () => {
    const aiAttempt = validateComplianceTransition({
      fromStage: 'REVIEWED',
      toStage: 'COMPLIANT',
      role: 'TAFM_ADMIN',
      isAiActor: true,
      evidence: {
        certificateNumber: 'EICR-2026-0091',
        competentPerson: 'J. Smith',
        inspectionDate: '2026-12-15',
      },
    });
    assert.equal(aiAttempt.allowed, false);
  });

  it('3. Evaluates all 7 Radar statuses and non-universal applicability', () => {
    assert.equal(
      evaluateComplianceRadarStatus({
        applicable: false,
        lifecycleStage: 'REQUIREMENT_CREATED',
        dueDate: '2026-01-01',
      }),
      'NOT_APPLICABLE'
    );

    assert.equal(
      evaluateComplianceRadarStatus({
        applicable: true,
        lifecycleStage: 'REVIEWED',
        dueDate: '2026-12-01',
        failedInspection: true,
      }),
      'FAILED_INSPECTION'
    );

    assert.equal(
      evaluateComplianceRadarStatus({
        applicable: true,
        lifecycleStage: 'REMEDIAL_ACTION_REQUIRED',
        dueDate: '2027-02-01',
      }),
      'REMEDIAL_ACTION_OUTSTANDING'
    );

    assert.equal(
      evaluateComplianceRadarStatus({
        applicable: true,
        lifecycleStage: 'SCHEDULED',
        dueDate: '2027-02-01',
        todayIso: '2026-12-17',
      }),
      'AWAITING_EVIDENCE'
    );

    assert.equal(
      evaluateComplianceRadarStatus({
        applicable: true,
        lifecycleStage: 'VERIFIED',
        dueDate: '2026-12-10',
        todayIso: '2026-12-17',
      }),
      'OVERDUE'
    );

    assert.equal(
      evaluateComplianceRadarStatus({
        applicable: true,
        lifecycleStage: 'VERIFIED',
        dueDate: '2027-01-05',
        reminderDaysBefore: 30,
        todayIso: '2026-12-17',
      }),
      'DUE_SOON'
    );

    assert.equal(
      evaluateComplianceRadarStatus({
        applicable: true,
        lifecycleStage: 'VERIFIED',
        dueDate: '2027-06-01',
        reminderDaysBefore: 30,
        todayIso: '2026-12-17',
      }),
      'COMPLIANT'
    );
  });
});
