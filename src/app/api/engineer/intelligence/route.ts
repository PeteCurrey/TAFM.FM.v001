import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { checkRateLimit } from '@/server/security/rate-limit';

const EngineerIntelSchema = z.object({
  woNumber: z.string().min(1),
  title: z.string().min(1),
  trade: z.string().min(1),
  description: z.string().default(''),
  hasBeforePhoto: z.boolean().default(false),
  hasAfterPhoto: z.boolean().default(false),
  hasSignature: z.boolean().default(false),
  checklistComplete: z.boolean().default(false),
});

export async function POST(req: Request) {
  const auth = await requireApiAuth('jobs:update_status');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rl = checkRateLimit(`eng-ai:${auth.ctx.userId}`, 30, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = EngineerIntelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid engineer intelligence request.' }, { status: 400 });
    }

    const { woNumber, title, trade, hasBeforePhoto, hasAfterPhoto, hasSignature, checklistComplete } =
      parsed.data;

    const missingEvidence: string[] = [];
    if (!hasBeforePhoto) missingEvidence.push('Before-work photograph');
    if (!hasAfterPhoto) missingEvidence.push('After-work completion photograph');
    if (!checklistComplete) missingEvidence.push('Full safety & functional checklist');
    if (!hasSignature) missingEvidence.push('Customer / site representative sign-off');

    const procedureSteps = [
      `Verify permit-to-work & local isolation in accordance with ${trade} Safe System of Work.`,
      `Inspect primary equipment nameplate and record condition against ${woNumber}.`,
      'Perform functional test post-intervention and log readings.',
    ];

    const draftCompletionNotes = `Attended ${woNumber} (${title}). Completed ${trade} inspection, verified safe isolation, carried out remedial/diagnostic checks, and tested system operation under load.`;

    return NextResponse.json({
      advisoryNotice:
        'Advisory Support Only: AI guidance assists documentation and evidence checks. It does not replace trade qualifications, competent-person judgement, or approved Safe Systems of Work.',
      mustNotOverrideSafeSystemsOfWork: true,
      faultSummary: `${trade} intervention required for: ${title}`,
      requiredDocumentation: [
        'Site Risk Assessment & Method Statement (RAMS)',
        trade.includes('HVAC') ? 'F-Gas Logbook / Refrigerant Record' : 'NICEIC / Statutory Test Sheet',
      ],
      procedureSteps,
      draftCompletionNotes,
      missingEvidence,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to generate engineer guidance.' }, { status: 500 });
  }
}
