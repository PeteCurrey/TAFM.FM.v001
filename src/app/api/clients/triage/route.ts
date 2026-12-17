import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { checkRateLimit, getClientIp } from '@/server/security/rate-limit';
import { recordSecurityEvent } from '@/server/security/audit-log';
import { retrieveAuthorisedPortfolioContext } from '@/server/ai/tenant-rag';
import { runStructuredFaultTriage } from '@/server/ai/triage-engine';

const TriageSchema = z.object({
  prompt: z.string().min(4).max(1500),
});

export async function POST(req: Request) {
  const auth = await requireApiAuth('jobs:create');
  if (!auth.ok) {
    await recordSecurityEvent({
      eventType: 'ACCESS_DENIED',
      severity: 'WARN',
      ipAddress: getClientIp(req),
      details: { route: '/api/clients/triage', error: auth.error },
    });
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rl = checkRateLimit(`triage:${auth.ctx.userId}`, 20, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Triage rate limit exceeded.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = TriageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please describe the issue in at least 4 characters.' },
        { status: 400 }
      );
    }

    const portfolio = await retrieveAuthorisedPortfolioContext(auth.ctx);
    const lower = parsed.data.prompt.toLowerCase();

    const matchedSite =
      portfolio.sites.find(
        (s) =>
          lower.includes(s.city.toLowerCase()) ||
          lower.includes(s.name.toLowerCase()) ||
          lower.includes(s.siteCode.toLowerCase())
      ) ?? portfolio.sites[0];

    const structured = runStructuredFaultTriage({
      prompt: parsed.data.prompt,
      availableAssets: portfolio.assets.map((a) => ({
        assetTag: a.assetTag,
        name: a.name,
        siteId: a.siteId,
      })),
    });

    const trimmed = parsed.data.prompt.trim();
    const title = trimmed.length > 72 ? `${trimmed.slice(0, 69)}...` : trimmed;

    return NextResponse.json({
      siteId: matchedSite?.id ?? '',
      siteName: matchedSite?.name ?? 'Managed Site',
      title: title.charAt(0).toUpperCase() + title.slice(1),
      ...structured,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to triage request' }, { status: 500 });
  }
}
