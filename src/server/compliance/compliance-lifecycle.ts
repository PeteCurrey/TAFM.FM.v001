import type { PlatformRole } from '@/server/security/rbac';

export type ComplianceCategory =
  | 'EICR'
  | 'GAS_SAFETY'
  | 'FIRE_RISK_ASSESSMENT'
  | 'FIRE_ALARM'
  | 'EMERGENCY_LIGHTING'
  | 'FIRE_EXTINGUISHERS'
  | 'SPRINKLER_SYSTEMS'
  | 'LEGIONELLA_ACOP_L8'
  | 'WATER_HYGIENE'
  | 'F_GAS'
  | 'LOLER'
  | 'ASBESTOS'
  | 'PRESSURE_SYSTEMS'
  | 'HVAC_INSPECTIONS'
  | 'ACCESS_EQUIPMENT'
  | 'CONTRACT_SPECIFIC';

export const COMPLIANCE_CATEGORY_LABELS: Record<ComplianceCategory, string> = {
  EICR: 'Electrical Installation Condition Report (EICR)',
  GAS_SAFETY: 'Commercial Gas Safety (CP15 / CP16)',
  FIRE_RISK_ASSESSMENT: 'Fire Risk Assessment (RRFSO)',
  FIRE_ALARM: 'Fire Alarm Inspection (BS 5839-1)',
  EMERGENCY_LIGHTING: 'Emergency Lighting (BS 5266-1)',
  FIRE_EXTINGUISHERS: 'Fire Extinguishers (BS 5306)',
  SPRINKLER_SYSTEMS: 'Sprinkler Systems (BS EN 12845)',
  LEGIONELLA_ACOP_L8: 'Legionella & ACOP L8 Controls',
  WATER_HYGIENE: 'Water Hygiene & Tank Cleaning',
  F_GAS: 'F-Gas Leak Inspection',
  LOLER: 'Lifting Equipment & LOLER',
  ASBESTOS: 'Asbestos Management Survey',
  PRESSURE_SYSTEMS: 'Pressure Systems (PSSR)',
  HVAC_INSPECTIONS: 'HVAC & TM44 Inspections',
  ACCESS_EQUIPMENT: 'Access & Fall-Arrest Equipment',
  CONTRACT_SPECIFIC: 'Contract-Specific Requirement',
};

export type ComplianceLifecycleStage =
  | 'REQUIREMENT_CREATED'
  | 'SCHEDULED'
  | 'INSPECTION_BOOKED'
  | 'INSPECTION_COMPLETED'
  | 'EVIDENCE_SUBMITTED'
  | 'REVIEWED'
  | 'COMPLIANT'
  | 'REMEDIAL_ACTION_REQUIRED'
  | 'VERIFIED'
  | 'CLOSED';

export type ComplianceRadarStatus =
  | 'COMPLIANT'
  | 'DUE_SOON'
  | 'OVERDUE'
  | 'FAILED_INSPECTION'
  | 'AWAITING_EVIDENCE'
  | 'REMEDIAL_ACTION_OUTSTANDING'
  | 'NOT_APPLICABLE';

const ALLOWED_COMPLIANCE_TRANSITIONS: Record<ComplianceLifecycleStage, ComplianceLifecycleStage[]> = {
  REQUIREMENT_CREATED: ['SCHEDULED'],
  SCHEDULED: ['INSPECTION_BOOKED'],
  INSPECTION_BOOKED: ['INSPECTION_COMPLETED'],
  INSPECTION_COMPLETED: ['EVIDENCE_SUBMITTED'],
  EVIDENCE_SUBMITTED: ['REVIEWED'],
  REVIEWED: ['COMPLIANT', 'REMEDIAL_ACTION_REQUIRED'],
  REMEDIAL_ACTION_REQUIRED: ['EVIDENCE_SUBMITTED', 'REVIEWED', 'COMPLIANT'],
  COMPLIANT: ['VERIFIED'],
  VERIFIED: ['CLOSED'],
  CLOSED: ['SCHEDULED'], // Renewal cycle
};

export function validateComplianceTransition(params: {
  fromStage: ComplianceLifecycleStage;
  toStage: ComplianceLifecycleStage;
  role: PlatformRole;
  isAiActor?: boolean;
  evidence?: {
    certificateNumber?: string | null;
    competentPerson?: string | null;
    inspectionDate?: string | null;
  };
}): { allowed: true } | { allowed: false; reason: string } {
  // AI must NEVER independently certify compliance or override competent-person decisions
  if (
    params.isAiActor &&
    (params.toStage === 'COMPLIANT' || params.toStage === 'VERIFIED' || params.toStage === 'CLOSED')
  ) {
    return {
      allowed: false,
      reason: 'AI cannot independently certify compliance or override competent-person verification.',
    };
  }

  const next = ALLOWED_COMPLIANCE_TRANSITIONS[params.fromStage] ?? [];
  if (!next.includes(params.toStage)) {
    return {
      allowed: false,
      reason: `Invalid compliance transition from ${params.fromStage} to ${params.toStage}.`,
    };
  }

  if (params.toStage === 'VERIFIED' && !['TAFM_ADMIN', 'CLIENT_ADMIN'].includes(params.role)) {
    return {
      allowed: false,
      reason: `Role ${params.role} cannot perform final compliance verification.`,
    };
  }

  // Traceable evidence required before marking COMPLIANT or VERIFIED
  if (params.toStage === 'COMPLIANT' || params.toStage === 'VERIFIED') {
    if (
      !params.evidence?.certificateNumber?.trim() ||
      !params.evidence?.competentPerson?.trim() ||
      !params.evidence?.inspectionDate?.trim()
    ) {
      return {
        allowed: false,
        reason:
          'Traceable certificateNumber, competentPerson, and inspectionDate are required before marking COMPLIANT or VERIFIED.',
      };
    }
  }

  return { allowed: true };
}

export function evaluateComplianceRadarStatus(params: {
  applicable: boolean;
  lifecycleStage: ComplianceLifecycleStage;
  dueDate: string;
  expiryDate?: string | null;
  reminderDaysBefore?: number;
  openRemedialsCount?: number;
  failedInspection?: boolean;
  todayIso?: string;
}): ComplianceRadarStatus {
  if (!params.applicable) return 'NOT_APPLICABLE';
  if (params.failedInspection) return 'FAILED_INSPECTION';
  if (
    params.lifecycleStage === 'REMEDIAL_ACTION_REQUIRED' ||
    (params.openRemedialsCount ?? 0) > 0
  ) {
    return 'REMEDIAL_ACTION_OUTSTANDING';
  }
  if (
    ['REQUIREMENT_CREATED', 'SCHEDULED', 'INSPECTION_BOOKED', 'INSPECTION_COMPLETED'].includes(
      params.lifecycleStage
    )
  ) {
    const today = params.todayIso ?? new Date().toISOString().slice(0, 10);
    if (params.dueDate < today) return 'OVERDUE';
    return 'AWAITING_EVIDENCE';
  }

  const today = params.todayIso ?? new Date().toISOString().slice(0, 10);
  const effectiveDue = params.expiryDate || params.dueDate;
  if (effectiveDue < today) return 'OVERDUE';

  const reminderDays = params.reminderDaysBefore ?? 30;
  const dueMs = new Date(effectiveDue).getTime();
  const todayMs = new Date(today).getTime();
  const daysUntilDue = Math.ceil((dueMs - todayMs) / (1000 * 60 * 60 * 24));

  if (daysUntilDue <= reminderDays) return 'DUE_SOON';
  return 'COMPLIANT';
}
