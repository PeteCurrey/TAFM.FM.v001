import type { AuthContext } from '../security/rbac';

export interface EngineerQualificationRecord {
  qualificationName: string;
  certificateNumber: string;
  expiresAt: string; // YYYY-MM-DD
  verified: boolean;
}

export interface SupplierComplianceRecord {
  onboardingStatus: 'PENDING_VERIFICATION' | 'APPROVED' | 'SUSPENDED';
  insuranceVerified: boolean;
  insuranceExpiry: string | null; // YYYY-MM-DD
}

export function checkEngineerQualificationGate(params: {
  qualifications: EngineerQualificationRecord[];
  requiredQualification?: string | null;
  todayIso?: string;
}): { permitted: true } | { permitted: false; reason: string } {
  if (!params.requiredQualification) {
    return { permitted: true };
  }

  const today = params.todayIso ?? new Date().toISOString().slice(0, 10);
  const reqLower = params.requiredQualification.toLowerCase();

  const matching = params.qualifications.find(
    (q) => q.qualificationName.toLowerCase() === reqLower
  );

  if (!matching) {
    return {
      permitted: false,
      reason: `Allocation blocked: engineer does not hold required qualification "${params.requiredQualification}".`,
    };
  }

  if (!matching.verified) {
    return {
      permitted: false,
      reason: `Allocation blocked: qualification "${params.requiredQualification}" (${matching.certificateNumber}) is awaiting verification.`,
    };
  }

  if (matching.expiresAt < today) {
    return {
      permitted: false,
      reason: `Allocation blocked: qualification "${params.requiredQualification}" expired on ${matching.expiresAt}.`,
    };
  }

  return { permitted: true };
}

export function checkSupplierComplianceGate(
  supplier: SupplierComplianceRecord,
  todayIso = new Date().toISOString().slice(0, 10)
): { permitted: true } | { permitted: false; reason: string } {
  if (supplier.onboardingStatus !== 'APPROVED') {
    return {
      permitted: false,
      reason: `Supplier onboarding status is ${supplier.onboardingStatus}; approval required before work allocation.`,
    };
  }

  if (!supplier.insuranceVerified) {
    return {
      permitted: false,
      reason: 'Supplier public/employers liability insurance is not verified.',
    };
  }

  if (!supplier.insuranceExpiry || supplier.insuranceExpiry < todayIso) {
    return {
      permitted: false,
      reason: `Supplier insurance expired (${supplier.insuranceExpiry ?? 'missing'}).`,
    };
  }

  return { permitted: true };
}

export interface EcosystemMessageRecord {
  id: string;
  organisationId: string;
  supplierOrgId?: string | null;
  engineerUserId?: string | null;
  visibility: 'ALL_PARTIES' | 'TAFM_SUPPLIER' | 'TAFM_ENGINEER' | 'CLIENT_TAFM';
  senderName: string;
  senderRole: string;
  message: string;
  createdAt: string;
}

export function filterEcosystemMessagesForRole(
  messages: EcosystemMessageRecord[],
  ctx: AuthContext
): EcosystemMessageRecord[] {
  if (!ctx.isActive) return [];
  if (ctx.role === 'TAFM_ADMIN') return messages;

  return messages.filter((m) => {
    if (ctx.role === 'CLIENT_ADMIN' || ctx.role === 'CLIENT_USER') {
      if (m.organisationId !== ctx.organisationId) return false;
      return m.visibility === 'ALL_PARTIES' || m.visibility === 'CLIENT_TAFM';
    }

    if (ctx.role === 'SUPPLIER_ADMIN') {
      if (m.supplierOrgId !== ctx.organisationId) return false;
      return m.visibility === 'ALL_PARTIES' || m.visibility === 'TAFM_SUPPLIER';
    }

    if (ctx.role === 'ENGINEER') {
      if (m.engineerUserId !== ctx.userId) return false;
      return m.visibility === 'ALL_PARTIES' || m.visibility === 'TAFM_ENGINEER';
    }

    return false;
  });
}
