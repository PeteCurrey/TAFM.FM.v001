import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { hasPermission } from '@/server/security/rbac';
import { retrieveAuthorisedPortfolioContext } from '@/server/ai/tenant-rag';
import { buildExecutiveCsvReport } from '@/server/clients/executive-intelligence';
import { buildTafmPdf } from '@/lib/pdf/tafm-pdf-builder';

const ExportSchema = z.object({
  reportType: z.enum([
    'ESTATE_PERFORMANCE',
    'SLA',
    'COMPLIANCE',
    'PPM',
    'MAINTENANCE_EXPENDITURE',
    'SUPPLIER_PERFORMANCE',
    'ASSET_CONDITION',
  ]),
  cadence: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY']),
  format: z.enum(['PDF', 'CSV']),
});

export async function POST(req: Request) {
  const auth = await requireApiAuth('sites:view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = ExportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid report export request.' }, { status: 400 });
    }

    const { reportType, cadence, format } = parsed.data;

    // Enforce commercial permissions for Maintenance Expenditure reports
    if (
      reportType === 'MAINTENANCE_EXPENDITURE' &&
      !hasPermission(auth.ctx, 'contracts:view') &&
      !hasPermission(auth.ctx, 'quotes:view')
    ) {
      return NextResponse.json(
        { error: 'Forbidden: commercial/expenditure reports require contracts:view or quotes:view permission.' },
        { status: 403 }
      );
    }

    const portfolio = await retrieveAuthorisedPortfolioContext(auth.ctx);

    let headers: string[] = [];
    let rows: Array<Array<string | number>> = [];

    if (reportType === 'COMPLIANCE') {
      headers = ['Site', 'Requirement', 'Status', 'Next Due', 'Certificate Ref'];
      rows = portfolio.compliance.map((c) => [
        c.siteName,
        c.title,
        c.status,
        c.nextDueAt,
        c.certificateRef,
      ]);
    } else if (reportType === 'ASSET_CONDITION') {
      headers = ['Asset Tag', 'Name', 'Site', 'Condition', 'Replacement Year'];
      rows = portfolio.assets.map((a) => [
        a.assetTag,
        a.name,
        a.siteName,
        a.condition,
        a.replacementYear,
      ]);
    } else if (reportType === 'MAINTENANCE_EXPENDITURE') {
      headers = ['Asset Tag', 'Asset', 'Site', 'Annual Maintenance (£)', 'Replacement CapEx (£)'];
      rows = portfolio.assets.map((a) => [
        a.assetTag,
        a.name,
        a.siteName,
        a.annualMaintenanceSpendGbp ?? 0,
        a.replacementCostGbp ?? 0,
      ]);
    } else if (reportType === 'SLA' || reportType === 'SUPPLIER_PERFORMANCE') {
      headers = ['Ticket', 'Site', 'Title', 'Priority', 'Status', 'SLA'];
      rows = portfolio.workOrders.map((w) => [
        w.number,
        w.siteName,
        w.title,
        w.priority,
        w.status,
        w.slaRemaining,
      ]);
    } else {
      headers = ['Site Code', 'Property', 'City', 'Health Status'];
      rows = portfolio.sites.map((s) => [s.siteCode, s.name, s.city, s.status]);
    }

    if (format === 'CSV') {
      const csv = buildExecutiveCsvReport({
        reportType,
        cadence,
        orgName: portfolio.organisationName,
        headers,
        rows,
      });

      return new NextResponse(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="tafm-${reportType.toLowerCase()}-${cadence.toLowerCase()}.csv"`,
        },
      });
    }

    const pdfBytes = await buildTafmPdf({
      toolTitle: `${reportType.replace(/_/g, ' ')} Report (${cadence})`,
      siteName: portfolio.organisationName,
      preparedFor: auth.ctx.fullName,
      summaryMetrics: [
        { label: 'Sites', value: String(portfolio.sites.length) },
        { label: 'Work Orders', value: String(portfolio.workOrders.length) },
        { label: 'Compliance Items', value: String(portfolio.compliance.length) },
        { label: 'Assets', value: String(portfolio.assets.length) },
      ],
      sections: [
        {
          heading: `${reportType.replace(/_/g, ' ')} — Authorised Records`,
          rows:
            rows.length > 0
              ? rows.map((r) => r.join(' | '))
              : ['No authorised records found for this reporting period.'],
        },
      ],
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="tafm-${reportType.toLowerCase()}-${cadence.toLowerCase()}.pdf"`,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to export executive report.' }, { status: 500 });
  }
}
