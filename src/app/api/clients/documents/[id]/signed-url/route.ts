import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { isSupabaseAuthConfigured, requireApiAuth } from '@/lib/portal/session';
import { canAccessDocument } from '@/server/security/rbac';
import { recordAuditLog, recordSecurityEvent } from '@/server/security/audit-log';
import { getClientIp } from '@/server/security/rate-limit';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('documents:view', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const { ctx } = auth;
  const ip = getClientIp(req);

  if (!isSupabaseAuthConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: 'Document storage is not configured in this environment.' },
      { status: 503 }
    );
  }

  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;
  const adminSb = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY);

  const { data: doc, error } = await adminSb
    .from('documents')
    .select('id, organisation_id, site_id, storage_path, filename')
    .eq('id', id)
    .single();

  if (error || !doc) {
    return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
  }

  if (!canAccessDocument(ctx, { organisationId: doc.organisation_id, siteId: doc.site_id })) {
    await recordSecurityEvent({
      eventType: 'ACCESS_DENIED',
      severity: 'CRITICAL',
      userId: ctx.userId,
      organisationId: ctx.organisationId,
      ipAddress: ip,
      details: { documentId: id, targetOrgId: doc.organisation_id },
    });
    return NextResponse.json({ error: 'Forbidden: cross-organisation document access denied.' }, { status: 403 });
  }

  const { data: signed, error: signErr } = await adminSb.storage
    .from('tafm-documents')
    .createSignedUrl(doc.storage_path, 120);

  if (signErr || !signed) {
    return NextResponse.json({ error: 'Unable to generate signed document URL.' }, { status: 500 });
  }

  await recordAuditLog({
    organisationId: ctx.organisationId,
    actorId: ctx.userId,
    action: 'DOCUMENT_SIGNED_URL_ISSUED',
    entityType: 'DOCUMENT',
    entityId: doc.id,
    ipAddress: ip,
  });

  return NextResponse.json({ url: signed.signedUrl, expiresInSeconds: 120 });
}
