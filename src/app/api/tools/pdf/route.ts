import { NextResponse } from 'next/server';
import { z } from 'zod';
import { buildTafmPdf } from '@/lib/pdf/tafm-pdf-builder';

const PdfRequestSchema = z.object({
  toolTitle: z.string().min(1),
  siteName: z.string().optional(),
  preparedFor: z.string().optional(),
  summaryMetrics: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .default([]),
  sections: z
    .array(z.object({ heading: z.string(), rows: z.array(z.string()) }))
    .default([]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = PdfRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid PDF payload' }, { status: 400 });
    }

    const bytes = await buildTafmPdf(parsed.data);
    const slug = parsed.data.toolTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="tafm-${slug}-report.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to generate TAFM PDF' }, { status: 500 });
  }
}
