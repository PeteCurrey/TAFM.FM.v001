import type { PlatformRole } from '@/server/security/rbac';

export type OperationalStatus =
  | 'REPORTED'
  | 'TRIAGED'
  | 'APPROVED'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'VERIFIED'
  | 'CLOSED'
  | 'CANCELLED';

export const WORK_ORDER_LIFECYCLE_ORDER: OperationalStatus[] = [
  'REPORTED',
  'TRIAGED',
  'APPROVED',
  'ASSIGNED',
  'ACCEPTED',
  'IN_PROGRESS',
  'ON_HOLD',
  'COMPLETED',
  'VERIFIED',
  'CLOSED',
];

const ALLOWED_TRANSITIONS: Record<OperationalStatus, OperationalStatus[]> = {
  REPORTED: ['TRIAGED', 'CANCELLED'],
  TRIAGED: ['APPROVED', 'ASSIGNED', 'CANCELLED'],
  APPROVED: ['ASSIGNED', 'CANCELLED'],
  ASSIGNED: ['ACCEPTED', 'ON_HOLD', 'CANCELLED'],
  ACCEPTED: ['IN_PROGRESS', 'ON_HOLD', 'CANCELLED'],
  IN_PROGRESS: ['ON_HOLD', 'COMPLETED', 'CANCELLED'],
  ON_HOLD: ['IN_PROGRESS', 'ASSIGNED', 'CANCELLED'],
  COMPLETED: ['VERIFIED', 'IN_PROGRESS'], // Can bounce back if verification fails
  VERIFIED: ['CLOSED'],
  CLOSED: ['TRIAGED'], // Reopen
  CANCELLED: ['TRIAGED'], // Reopen
};

const ROLE_TRANSITION_PERMISSIONS: Record<PlatformRole, OperationalStatus[]> = {
  TAFM_ADMIN: [
    'REPORTED',
    'TRIAGED',
    'APPROVED',
    'ASSIGNED',
    'ACCEPTED',
    'IN_PROGRESS',
    'ON_HOLD',
    'COMPLETED',
    'VERIFIED',
    'CLOSED',
    'CANCELLED',
  ],
  CLIENT_ADMIN: ['REPORTED', 'APPROVED', 'VERIFIED', 'CLOSED', 'CANCELLED', 'TRIAGED'],
  CLIENT_USER: ['REPORTED', 'VERIFIED'],
  SUPPLIER_ADMIN: ['ACCEPTED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED'],
  ENGINEER: ['ACCEPTED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED'],
};

export function validateStatusTransition(
  fromStatus: OperationalStatus,
  toStatus: OperationalStatus,
  role: PlatformRole
): { allowed: true } | { allowed: false; reason: string } {
  if (fromStatus === toStatus) {
    return { allowed: false, reason: `Work order is already in status ${toStatus}.` };
  }

  const nextOptions = ALLOWED_TRANSITIONS[fromStatus] ?? [];
  if (!nextOptions.includes(toStatus)) {
    return {
      allowed: false,
      reason: `Invalid lifecycle transition from ${fromStatus} to ${toStatus}.`,
    };
  }

  const permittedForRole = ROLE_TRANSITION_PERMISSIONS[role] ?? [];
  if (!permittedForRole.includes(toStatus)) {
    return {
      allowed: false,
      reason: `Role ${role} is not permitted to transition a work order to ${toStatus}.`,
    };
  }

  return { allowed: true };
}
