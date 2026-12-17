import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { checkRateLimit } from '@/server/security/rate-limit';

const InterpretSchema = z.object({
  certificateText: z.string().min(10).max(8000),
});

function deterministicInterpret(text: string) {
  const certMatch = text.match(/(?:cert(?:ificate)?\s*(?:no|ref|number)?[:\s#-]*)([A-Z0-9-]{5,24})/i);
  const dateMatches = text.match(/\b\d{4}-\d{2}-\d{2}\b|\b\d{2}\/\d{2}\/\d{4}\b/g) ?? [];
  const hasUnsatisfactory = /unsatisfactory|c1|c2|fail|overdue|remedial/i.test(text);

  const missingFields: string[] = [];
  if (!certMatch) missingFields.push('Certificate Number');
  if (dateMatches.length === 0) missingFields.push('Inspection / Expiry Date');
  if (!/engineer|inspector|competent|niceic|gas safe|fgas/i.test(text)) {
    missingFields.push('Competent Person / Accreditation Reference');
  }

  return {
    extractedCertificateNumber: certMatch?.[1] ?? null,
    detectedDates: dateMatches.slice(0, 3),
    suggestedFindings: hasUnsatisfactory
      ? 'Potential defects or unsatisfactory observations detected — competent-person review required.'
      : 'No obvious defect keywords detected in submitted text; manual verification required.',
    missingFields,
    canCertifyCompliance: false,
    advisoryNotice:
      'Advisory Only: AI interpretation assists metadata extraction and gap spotting. It cannot certify statutory compliance or override a competent person.',
    engine: 'tafm-deterministic-parser',
  };
}

export async function POST(req: Request) {
  const auth = await requireApiAuth('ai:use');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rl = checkRateLimit(`cmp-ai:${auth.ctx.userId}`, 20, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = InterpretSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please paste at least 10 characters of certificate text.' },
        { status: 400 }
      );
    }

    const result = deterministicInterpret(parsed.data.certificateText);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Failed to interpret certificate.' }, { status: 500 });
  }
}
