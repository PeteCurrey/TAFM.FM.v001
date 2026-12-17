import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  canAccessDocument,
  canAccessOrganisationRecord,
  canEngineerAccessWorkOrder,
  canSupplierAccessWorkOrder,
  hasPermission,
  type AuthContext,
} from '../src/server/security/rbac.ts';
import {
  revokeUserSessions,
  setUserSuspended,
  signSessionToken,
  verifySessionToken,
} from '../src/server/security/session-tokens.ts';
import { checkRateLimit } from '../src/server/security/rate-limit.ts';
import { verifySameOrigin } from '../src/server/security/csrf.ts';

const clientA: AuthContext = {
  userId: 'user-client-a',
  email: 'alice@clienta.co.uk',
  fullName: 'Alice A',
  organisationId: 'org-client-a',
  organisationName: 'Client A Ltd',
  orgType: 'CLIENT',
  role: 'CLIENT_ADMIN',
  scopedSiteIds: null,
  isActive: true,
  isDemo: false,
  tokenVersion: 1,
};

const clientAScoped: AuthContext = {
  ...clientA,
  userId: 'user-client-a-scoped',
  role: 'CLIENT_USER',
  scopedSiteIds: ['site-a-1'],
};

const engineer1: AuthContext = {
  userId: 'user-eng-1',
  email: 'eng1@tafm.co.uk',
  fullName: 'Engineer One',
  organisationId: 'org-tafm',
  organisationName: 'TAFM Field',
  orgType: 'INTERNAL',
  role: 'ENGINEER',
  scopedSiteIds: null,
  isActive: true,
  isDemo: false,
  tokenVersion: 1,
};

const supplierA: AuthContext = {
  userId: 'user-sup-a',
  email: 'dispatch@suppliera.co.uk',
  fullName: 'Supplier A',
  organisationId: 'org-supplier-a',
  organisationName: 'Supplier A HVAC',
  orgType: 'SUPPLIER',
  role: 'SUPPLIER_ADMIN',
  scopedSiteIds: null,
  isActive: true,
  isDemo: false,
  tokenVersion: 1,
};

describe('TAFM Directive 013 — Multi-Tenant Isolation & Security Tests', () => {
  it('1. A client cannot access another client organisation records', () => {
    assert.equal(canAccessOrganisationRecord(clientA, 'org-client-a', 'site-a-1'), true);
    assert.equal(canAccessOrganisationRecord(clientA, 'org-client-b', 'site-b-1'), false);

    // Site-scoped client user can only access permitted sites within their own org
    assert.equal(canAccessOrganisationRecord(clientAScoped, 'org-client-a', 'site-a-1'), true);
    assert.equal(canAccessOrganisationRecord(clientAScoped, 'org-client-a', 'site-a-2'), false);
  });

  it('2. An engineer cannot access unassigned jobs', () => {
    const assignedJob = {
      organisationId: 'org-client-a',
      siteId: 'site-a-1',
      assignedEngineerId: 'user-eng-1',
    };
    const unassignedJob = {
      organisationId: 'org-client-a',
      siteId: 'site-a-1',
      assignedEngineerId: 'user-eng-2',
    };

    assert.equal(canEngineerAccessWorkOrder(engineer1, assignedJob), true);
    assert.equal(canEngineerAccessWorkOrder(engineer1, unassignedJob), false);
    assert.equal(
      canEngineerAccessWorkOrder(engineer1, { organisationId: 'org-client-a', assignedEngineerId: null }),
      false
    );
  });

  it('3. A supplier cannot view another supplier work', () => {
    const supplierAJob = {
      organisationId: 'org-client-a',
      assignedSupplierId: 'org-supplier-a',
    };
    const supplierBJob = {
      organisationId: 'org-client-a',
      assignedSupplierId: 'org-supplier-b',
    };

    assert.equal(canSupplierAccessWorkOrder(supplierA, supplierAJob), true);
    assert.equal(canSupplierAccessWorkOrder(supplierA, supplierBJob), false);
    assert.equal(
      canSupplierAccessWorkOrder(supplierA, { organisationId: 'org-client-a', assignedSupplierId: null }),
      false
    );
  });

  it('4. Unauthorised roles & users cannot access protected permissions or cross-origin mutations', () => {
    assert.equal(hasPermission(clientAScoped, 'quotes:approve'), false);
    assert.equal(hasPermission(clientAScoped, 'users:manage_global'), false);
    assert.equal(hasPermission(engineer1, 'quotes:approve'), false);
    assert.equal(hasPermission(supplierA, 'ai:use'), false);
    assert.equal(hasPermission(clientA, 'quotes:approve'), true);

    // Inactive user loses all permissions
    assert.equal(hasPermission({ ...clientA, isActive: false }, 'sites:view'), false);

    // CSRF origin check rejects cross-origin browser requests
    const badReq = new Request('https://tafm.co.uk/api/auth/login', {
      method: 'POST',
      headers: { host: 'tafm.co.uk', origin: 'https://evil-attacker.example' },
    });
    assert.equal(verifySameOrigin(badReq), false);

    // Rate limiter blocks excessive attempts
    const key = `test-rl-${Date.now()}`;
    assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
    assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
    assert.equal(checkRateLimit(key, 2, 60_000).allowed, false);
  });

  it('5. Expired, tampered, suspended, and globally revoked sessions are rejected', () => {
    const token = signSessionToken(
      {
        sub: 'user-rev-test',
        email: 'rev@clienta.co.uk',
        fullName: 'Rev Test',
        orgId: 'org-client-a',
        orgName: 'Client A',
        orgType: 'CLIENT',
        role: 'CLIENT_ADMIN',
        scopedSiteIds: null,
        tokenVersion: 1,
        isDemo: false,
      },
      60
    );

    const now = Math.floor(Date.now() / 1000);
    assert.equal(verifySessionToken(token, now).valid, true);

    // Expired token rejected
    const expiredResult = verifySessionToken(token, now + 120);
    assert.equal(expiredResult.valid, false);
    if (!expiredResult.valid) {
      assert.equal(expiredResult.reason, 'EXPIRED');
    }

    // Tampered token rejected
    const tampered = `${token.slice(0, -2)}xx`;
    const tamperedResult = verifySessionToken(tampered, now);
    assert.equal(tamperedResult.valid, false);
    if (!tamperedResult.valid) {
      assert.equal(tamperedResult.reason, 'INVALID_SIGNATURE');
    }

    // Revoked session rejected
    revokeUserSessions('user-rev-test', 2);
    const revokedResult = verifySessionToken(token, now);
    assert.equal(revokedResult.valid, false);
    if (!revokedResult.valid) {
      assert.equal(revokedResult.reason, 'REVOKED');
    }

    // Suspended user rejected
    setUserSuspended('user-susp-test', true);
    const suspToken = signSessionToken(
      {
        sub: 'user-susp-test',
        email: 'susp@clienta.co.uk',
        fullName: 'Susp Test',
        orgId: 'org-client-a',
        orgName: 'Client A',
        orgType: 'CLIENT',
        role: 'CLIENT_USER',
        scopedSiteIds: null,
        tokenVersion: 1,
        isDemo: false,
      },
      60
    );
    const suspResult = verifySessionToken(suspToken, now);
    assert.equal(suspResult.valid, false);
    if (!suspResult.valid) {
      assert.equal(suspResult.reason, 'SUSPENDED');
    }
  });

  it('6. Document access strictly respects organisation, site scope, and supplier assignment', () => {
    const docClientA = { organisationId: 'org-client-a', siteId: 'site-a-1', assignedSupplierId: 'org-supplier-a' };
    const docClientB = { organisationId: 'org-client-b', siteId: 'site-b-1', assignedSupplierId: 'org-supplier-b' };

    assert.equal(canAccessDocument(clientA, docClientA), true);
    assert.equal(canAccessDocument(clientA, docClientB), false);

    // Scoped client cannot access site-a-2 document
    assert.equal(
      canAccessDocument(clientAScoped, { organisationId: 'org-client-a', siteId: 'site-a-2' }),
      false
    );

    // Supplier A can access only documents linked to their assigned work
    assert.equal(canAccessDocument(supplierA, docClientA), true);
    assert.equal(canAccessDocument(supplierA, docClientB), false);
  });
});
