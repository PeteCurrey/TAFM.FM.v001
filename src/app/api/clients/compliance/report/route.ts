import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { buildTafmPdf } from '@/lib/pdf/tafm-pdf-builder';

const ReportSchema = z.object({
  scopeLabel: z.string().default('Portfolio'),
  siteFilter: z.string().optional(),
  categoryFilter: z.string().optional(),
  reportingPeriod: z.string().optional(),
  supplierFilter: z.string().optional(),
  outstandingRiskOnly: z.boolean().optional(),
  rows: z
    .array(
      z.object({
        siteName: z.string(),
        title: z.string(),
        regulation: z.string(),
        status: z.string(),
        nextDueAt: z.string(),
        certificateRef: z.string(),
        responsibleParty: z.string(),
      })
    )
    .default([]),
});

export async function POST(req: Request) {
  const auth = await requireApiAuth('compliance:view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = ReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid compliance report request.' }, { status: 400 });
    }

    const { rows, scopeLabel, siteFilter, categoryFilter, reportingPeriod, supplierFilter, outstandingRiskOnly } =
      parsed.data;

    const overdueCount = rows.filter((r) => r.status === 'OVERDUE' || r.status === 'FAILED_INSPECTION').length;
    const dueSoonCount = rows.filter((r) => r.status === 'DUE_SOON').length;
    const compliantCount = rows.filter((r) => r.status === 'COMPLIANT').length;

    const bytes = await buildTafmPdf({
      toolTitle: 'Statutory Compliance & Assurance Report',
      siteName: siteFilter || scopeLabel,
      preparedFor: auth.ctx.organisationName,
      summaryMetrics: [
        { label: 'Records Included', value: String(rows.length) },
        { label: 'Compliant', value: String(compliantCount) },
        { label: 'Due Soon', value: String(dueSoonCount) },
        { label: 'Overdue / Risk', value: String(overdueCount) },
      ],
      sections: [
        {
          heading: 'Report Parameters & Governance Scope',
          rows: [
            `Organisation: ${auth.ctx.organisationName}`,
            `Category Filter: ${categoryFilter || 'All Applicable Categories'}`,
            `Reporting Period: ${reportingPeriod || 'Current Rolling 12 Months'}`,
            `Supplier Filter: ${supplierFilter || 'All Approved Contractors'}`,
            `Outstanding Risk Only: ${outstandingRiskOnly ? 'Yes' : 'No'}`,
          ],
        },
        {
          heading: 'Traceable Compliance Register',
          rows:
            rows.length > 0
              ? rows.map(
                  (r) =>
                    `${r.siteName} | ${r.title} (${r.regulation}) | Status: ${r.status} | Due: ${r.nextDueAt} | Cert: ${r.certificateRef} | ${r.responsibleParty}`
                )
              : ['No records matched the selected report filters.'],
        },
      ],
    });

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="tafm-compliance-assurance-report.pdf"',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to generate compliance PDF report.' }, { status: 500 });
  }
}
