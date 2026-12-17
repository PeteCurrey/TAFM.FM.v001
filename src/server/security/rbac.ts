export type PlatformRole =
  | 'TAFM_ADMIN'
  | 'CLIENT_ADMIN'
  | 'CLIENT_USER'
  | 'SUPPLIER_ADMIN'
  | 'ENGINEER';

export type Permission =
  | 'platform:admin'
  | 'users:manage_global'
  | 'users:manage_org'
  | 'orgs:manage'
  | 'contracts:view'
  | 'contracts:manage'
  | 'sites:view'
  | 'sites:manage'
  | 'jobs:view_org'
  | 'jobs:view_assigned'
  | 'jobs:create'
  | 'jobs:update_status'
  | 'quotes:view'
  | 'quotes:approve'
  | 'compliance:view'
  | 'compliance:verify'
  | 'documents:view'
  | 'documents:upload'
  | 'ai:use';

export const ROLE_PERMISSIONS: Record<PlatformRole, Permission[]> = {
  TAFM_ADMIN: [
    'platform:admin',
    'users:manage_global',
    'users:manage_org',
    'orgs:manage',
    'contracts:view',
    'contracts:manage',
    'sites:view',
    'sites:manage',
    'jobs:view_org',
    'jobs:view_assigned',
    'jobs:create',
    'jobs:update_status',
    'quotes:view',
    'quotes:approve',
    'compliance:view',
    'compliance:verify',
    'documents:view',
    'documents:upload',
    'ai:use',
  ],
  CLIENT_ADMIN: [
    'users:manage_org',
    'contracts:view',
    'sites:view',
    'sites:manage',
    'jobs:view_org',
    'jobs:create',
    'quotes:view',
    'quotes:approve',
    'compliance:view',
    'documents:view',
    'ai:use',
  ],
  CLIENT_USER: [
    'sites:view',
    'jobs:view_org',
    'jobs:create',
    'compliance:view',
    'documents:view',
    'ai:use',
  ],
  SUPPLIER_ADMIN: [
    'users:manage_org',
    'contracts:view',
    'jobs:view_assigned',
    'jobs:update_status',
    'documents:view',
    'documents:upload',
  ],
  ENGINEER: [
    'jobs:view_assigned',
    'jobs:update_status',
    'documents:view',
    'documents:upload',
  ],
};

export interface AuthContext {
  userId: string;
  email: string;
  fullName: string;
  organisationId: string;
  organisationName: string;
  orgType: 'CLIENT' | 'SUPPLIER' | 'INTERNAL';
  role: PlatformRole;
  customPermissions?: Permission[];
  scopedSiteIds: string[] | null;
  isActive: boolean;
  isDemo: boolean;
  tokenVersion: number;
}

export function hasPermission(ctx: AuthContext, permission: Permission): boolean {
  if (!ctx.isActive) return false;
  if (ctx.role === 'TAFM_ADMIN') return true;
  const base = ROLE_PERMISSIONS[ctx.role] ?? [];
  if (base.includes(permission)) return true;
  return Boolean(ctx.customPermissions?.includes(permission));
}

export function canAccessOrganisationRecord(
  ctx: AuthContext,
  recordOrgId: string,
  recordSiteId?: string | null
): boolean {
  if (!ctx.isActive) return false;
  if (ctx.role === 'TAFM_ADMIN') return true;
  if (ctx.organisationId !== recordOrgId) return false;
  if (recordSiteId && ctx.scopedSiteIds && ctx.scopedSiteIds.length > 0) {
    return ctx.scopedSiteIds.includes(recordSiteId);
  }
  return true;
}

export function canEngineerAccessWorkOrder(
  ctx: AuthContext,
  workOrder: { assignedEngineerId?: string | null; organisationId: string; siteId?: string | null }
): boolean {
  if (!ctx.isActive) return false;
  if (ctx.role === 'TAFM_ADMIN') return true;
  if (ctx.role === 'ENGINEER') {
    return workOrder.assignedEngineerId === ctx.userId;
  }
  if (ctx.role === 'CLIENT_ADMIN' || ctx.role === 'CLIENT_USER') {
    return canAccessOrganisationRecord(ctx, workOrder.organisationId, workOrder.siteId);
  }
  return false;
}

export function canSupplierAccessWorkOrder(
  ctx: AuthContext,
  workOrder: { assignedSupplierId?: string | null; organisationId: string }
): boolean {
  if (!ctx.isActive) return false;
  if (ctx.role === 'TAFM_ADMIN') return true;
  if (ctx.role === 'SUPPLIER_ADMIN') {
    return Boolean(workOrder.assignedSupplierId && workOrder.assignedSupplierId === ctx.organisationId);
  }
  return false;
}

export function canAccessDocument(
  ctx: AuthContext,
  doc: { organisationId: string; siteId?: string | null; assignedSupplierId?: string | null }
): boolean {
  if (!ctx.isActive) return false;
  if (ctx.role === 'TAFM_ADMIN') return true;
  if (ctx.role === 'SUPPLIER_ADMIN') {
    return Boolean(doc.assignedSupplierId && doc.assignedSupplierId === ctx.organisationId);
  }
  return canAccessOrganisationRecord(ctx, doc.organisationId, doc.siteId);
}
