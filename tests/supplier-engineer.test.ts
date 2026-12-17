import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkEngineerQualificationGate,
  checkSupplierComplianceGate,
  filterEcosystemMessagesForRole,
} from '../src/server/operations/qualification-gate.ts';
import type { AuthContext } from '../src/server/security/rbac.ts';

const supplierCtx: AuthContext = {
  userId: 'u-sup-1',
  email: 'dispatch@sup1.co.uk',
  fullName: 'Sup 1',
  organisationId: 'org-sup-1',
  organisationName: 'Supplier One',
  orgType: 'SUPPLIER',
  role: 'SUPPLIER_ADMIN',
  scopedSiteIds: null,
  isActive: true,
  isDemo: false,
  tokenVersion: 1,
};

const engineerCtx: AuthContext = {
  userId: 'u-eng-1',
  email: 'eng1@tafm.co.uk',
  fullName: 'Eng 1',
  organisationId: 'org-tafm',
  organisationName: 'TAFM Field',
  orgType: 'INTERNAL',
  role: 'ENGINEER',
  scopedSiteIds: null,
  isActive: true,
  isDemo: false,
  tokenVersion: 1,
};

describe('TAFM Directive 020 — Supplier & Engineer Ecosystem Tests', () => {
  it('1. Blocks allocation when engineer qualification is missing, unverified, or expired', () => {
    const today = '2026-12-17';

    // Missing qualification
    assert.equal(
      checkEngineerQualificationGate({
        qualifications: [],
        requiredQualification: 'F-GAS',
        todayIso: today,
      }).permitted,
      false
    );

    // Unverified qualification
    assert.equal(
      checkEngineerQualificationGate({
        qualifications: [
          { qualificationName: 'F-GAS', certificateNumber: 'FG-1', expiresAt: '2027-06-01', verified: false },
        ],
        requiredQualification: 'F-GAS',
        todayIso: today,
      }).permitted,
      false
    );

    // Expired qualification
    assert.equal(
      checkEngineerQualificationGate({
        qualifications: [
          { qualificationName: 'F-GAS', certificateNumber: 'FG-1', expiresAt: '2026-12-01', verified: true },
        ],
        requiredQualification: 'F-GAS',
        todayIso: today,
      }).permitted,
      false
    );

    // Valid, verified, unexpired qualification
    assert.equal(
      checkEngineerQualificationGate({
        qualifications: [
          { qualificationName: 'F-GAS', certificateNumber: 'FG-1', expiresAt: '2027-06-01', verified: true },
        ],
        requiredQualification: 'F-GAS',
        todayIso: today,
      }).permitted,
      true
    );
  });

  it('2. Blocks supplier allocation unless onboarding is APPROVED and insurance is verified & in-date', () => {
    assert.equal(
      checkSupplierComplianceGate(
        { onboardingStatus: 'PENDING_VERIFICATION', insuranceVerified: true, insuranceExpiry: '2027-12-01' },
        '2026-12-17'
      ).permitted,
      false
    );

    assert.equal(
      checkSupplierComplianceGate(
        { onboardingStatus: 'APPROVED', insuranceVerified: true, insuranceExpiry: '2026-12-01' },
        '2026-12-17'
      ).permitted,
      false
    );

    assert.equal(
      checkSupplierComplianceGate(
        { onboardingStatus: 'APPROVED', insuranceVerified: true, insuranceExpiry: '2027-12-01' },
        '2026-12-17'
      ).permitted,
      true
    );
  });

  it('3. Enforces role-appropriate visibility on ecosystem communications', () => {
    const msgs = [
      {
        id: 'm1',
        organisationId: 'org-client-1',
        supplierOrgId: 'org-sup-1',
        engineerUserId: 'u-eng-1',
        visibility: 'ALL_PARTIES' as const,
        senderName: 'Dispatch',
        senderRole: 'TAFM_ADMIN',
        message: 'Public update',
        createdAt: '2026-12-17T10:00:00Z',
      },
      {
        id: 'm2',
        organisationId: 'org-client-1',
        supplierOrgId: 'org-sup-2',
        engineerUserId: 'u-eng-2',
        visibility: 'TAFM_SUPPLIER' as const,
        senderName: 'Commercial',
        senderRole: 'TAFM_ADMIN',
        message: 'Supplier 2 private rate note',
        createdAt: '2026-12-17T10:05:00Z',
      },
      {
        id: 'm3',
        organisationId: 'org-client-1',
        supplierOrgId: 'org-sup-1',
        engineerUserId: 'u-eng-1',
        visibility: 'TAFM_ENGINEER' as const,
        senderName: 'Tech Lead',
        senderRole: 'TAFM_ADMIN',
        message: 'Engineer 1 safety briefing',
        createdAt: '2026-12-17T10:10:00Z',
      },
    ];

    const supMsgs = filterEcosystemMessagesForRole(msgs, supplierCtx);
    assert.equal(supMsgs.length, 1);
    assert.equal(supMsgs[0].id, 'm1');

    const engMsgs = filterEcosystemMessagesForRole(msgs, engineerCtx);
    assert.equal(engMsgs.length, 2);
    assert.deepEqual(
      engMsgs.map((m) => m.id),
      ['m1', 'm3']
    );
  });
});
