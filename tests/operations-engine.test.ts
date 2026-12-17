import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateStatusTransition } from '../src/server/operations/work-order-lifecycle.ts';
import { addSlaMinutes, evaluateSlaStatus } from '../src/server/operations/sla-engine.ts';
import { rankEngineersForWorkOrder } from '../src/server/operations/allocation-engine.ts';

describe('TAFM Directive 015 — Operations Engine Tests', () => {
  it('1. Enforces 10-stage work order lifecycle, role permissions, and reopening', () => {
    // Valid flow
    assert.equal(validateStatusTransition('REPORTED', 'TRIAGED', 'TAFM_ADMIN').allowed, true);
    assert.equal(validateStatusTransition('ASSIGNED', 'ACCEPTED', 'ENGINEER').allowed, true);
    assert.equal(validateStatusTransition('COMPLETED', 'VERIFIED', 'CLIENT_USER').allowed, true);
    assert.equal(validateStatusTransition('VERIFIED', 'CLOSED', 'CLIENT_ADMIN').allowed, true);

    // Reopen from CLOSED or CANCELLED
    assert.equal(validateStatusTransition('CLOSED', 'TRIAGED', 'CLIENT_ADMIN').allowed, true);
    assert.equal(validateStatusTransition('CANCELLED', 'TRIAGED', 'TAFM_ADMIN').allowed, true);

    // Invalid jump or unauthorised role
    assert.equal(validateStatusTransition('REPORTED', 'CLOSED', 'TAFM_ADMIN').allowed, false);
    assert.equal(validateStatusTransition('COMPLETED', 'VERIFIED', 'ENGINEER').allowed, false);
  });

  it('2. Calculates business-hours SLAs and pause/resume exclusions accurately', () => {
    // Friday 17:00 UTC + 120 business mins -> Monday 09:00 UTC
    const fridayLate = new Date('2026-12-18T17:00:00Z');
    const due = addSlaMinutes(fridayLate, 120, true);
    assert.equal(due.toISOString(), '2026-12-21T09:00:00.000Z');

    // Pause extends effective resolution deadline
    const baseDue = new Date('2026-12-17T12:00:00Z');
    const now = new Date('2026-12-17T12:30:00Z');
    const breachedWithoutPause = evaluateSlaStatus({
      resolutionDueAt: baseDue,
      totalPausedMinutes: 0,
      now,
    });
    assert.equal(breachedWithoutPause.breachStatus, 'BREACHED');

    const onTrackWithPause = evaluateSlaStatus({
      resolutionDueAt: baseDue,
      totalPausedMinutes: 240, // 4h exclusion
      now,
    });
    assert.equal(onTrackWithPause.breachStatus, 'ON_TRACK');
  });

  it('3. Ranks engineers by availability, trade, certification, capacity, and region', () => {
    const ranked = rankEngineersForWorkOrder(
      [
        {
          id: 'e1',
          userId: 'u1',
          fullName: 'Unqualified Local',
          trades: ['Plumbing'],
          certifications: [],
          homeRegion: 'West Midlands',
          latitude: 52.48,
          longitude: -1.89,
          availabilityStatus: 'AVAILABLE',
          activeJobCount: 0,
          maxConcurrentJobs: 4,
        },
        {
          id: 'e2',
          userId: 'u2',
          fullName: 'Certified Midlands F-Gas',
          trades: ['HVAC & Refrigeration'],
          certifications: ['F-GAS'],
          homeRegion: 'West Midlands',
          latitude: 52.48,
          longitude: -1.89,
          availabilityStatus: 'AVAILABLE',
          activeJobCount: 1,
          maxConcurrentJobs: 4,
        },
      ],
      {
        trade: 'HVAC & Refrigeration',
        requiredCertification: 'F-GAS',
        siteRegion: 'West Midlands',
        siteLatitude: 52.48,
        siteLongitude: -1.89,
        priority: 'P1_EMERGENCY',
      }
    );

    assert.equal(ranked[0].candidate.id, 'e2');
    assert.equal(ranked[0].eligible, true);
    assert.equal(ranked[1].eligible, false);
  });
});
