import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/portal/session';
import { checkRateLimit, getClientIp } from '@/server/security/rate-limit';
import { recordSecurityEvent } from '@/server/security/audit-log';
import { getServiceSupabaseClient } from '@/server/db/supabase';
import { invokeAiProvider } from '@/server/ai/provider-client';
import {
  retrieveAuthorisedPortfolioContext,
  type AuthorisedCitation,
  type AuthorisedPortfolioContext,
} from '@/server/ai/tenant-rag';

const PROMPT_VERSION = 'tafm-copilot-v2.0';

const RequestSchema = z.object({
  message: z.string().min(1).max(2000),
  currentRoute: z.string().optional(),
});

function buildAuthorisedSummaryAndCitations(
  message: string,
  ctxData: AuthorisedPortfolioContext
): {
  summaryText: string;
  citations: AuthorisedCitation[];
  suggestedActions: Array<{
    actionType: 'DRAFT_WORK_ORDER' | 'COMPLIANCE_REMINDER' | 'MONTHLY_REPORT';
    title: string;
    description: string;
  }>;
} {
  const q = message.toLowerCase();
  const citations: AuthorisedCitation[] = [];
  const suggestedActions: Array<{
    actionType: 'DRAFT_WORK_ORDER' | 'COMPLIANCE_REMINDER' | 'MONTHLY_REPORT';
    title: string;
    description: string;
  }> = [];

  const openWos = ctxData.workOrders.filter((w) => !['COMPLETED', 'CLOSED', 'CANCELLED'].includes(w.status));
  const flaggedCompliance = ctxData.compliance.filter((c) => c.status !== 'COMPLIANT');

  if (q.includes('compliance') || q.includes('expir') || q.includes('overdue') || q.includes('certificate')) {
    flaggedCompliance.slice(0, 4).forEach((c) => {
      citations.push({
        type: 'COMPLIANCE',
        ref: c.certificateRef,
        label: `${c.siteName}: ${c.title} (${c.status})`,
        href: '/clients/compliance',
      });
    });
    if (flaggedCompliance.length > 0) {
      suggestedActions.push({
        actionType: 'COMPLIANCE_REMINDER',
        title: `Prepare Compliance Renewal Reminder (${flaggedCompliance.length} items)`,
        description: 'Drafts a contractor & site-lead reminder for overdue/due-soon statutory items.',
      });
    }
    return {
      summaryText:
        flaggedCompliance.length > 0
          ? `Found ${flaggedCompliance.length} compliance item(s) requiring attention in ${ctxData.organisationName}:\n` +
            flaggedCompliance
              .slice(0, 5)
              .map((c) => `• ${c.siteName}: ${c.title} — ${c.status} (Due ${c.nextDueAt}, Ref ${c.certificateRef})`)
              .join('\n')
          : `All ${ctxData.compliance.length} tracked compliance records in ${ctxData.organisationName} are currently COMPLIANT.`,
      citations,
      suggestedActions,
    };
  }

  if (q.includes('predict') || q.includes('repeat') || q.includes('failure') || q.includes('replace')) {
    ctxData.predictiveSignals.slice(0, 4).forEach((sig) => {
      citations.push({
        type: 'ASSET',
        ref: sig.assetTag,
        label: `${sig.assetTag} (${sig.classification})`,
        href: '/clients/assets',
      });
    });
    return {
      summaryText:
        ctxData.predictiveSignals.length > 0
          ? `Predictive Maintenance Signals (${ctxData.predictiveSignals.length}):\n` +
            ctxData.predictiveSignals
              .slice(0, 5)
              .map((s) => `• [${s.classification}] ${s.assetTag} (${s.siteName}): ${s.rationale}`)
              .join('\n')
          : 'No predictive failure or ageing asset signals detected in your current register.',
      citations,
      suggestedActions,
    };
  }

  if (q.includes('p1') || q.includes('p2') || q.includes('job') || q.includes('sla') || q.includes('maintenance')) {
    const urgent = openWos.filter((w) => w.priority === 'P1_EMERGENCY' || w.priority === 'P2_URGENT');
    (urgent.length > 0 ? urgent : openWos).slice(0, 4).forEach((w) => {
      citations.push({
        type: 'WORK_ORDER',
        ref: w.number,
        label: `${w.number} (${w.siteName})`,
        href: '/clients/work-orders',
      });
    });
    suggestedActions.push({
      actionType: 'DRAFT_WORK_ORDER',
      title: 'Draft Follow-Up Work Order',
      description: 'Prepare a new maintenance work order for human confirmation.',
    });
    return {
      summaryText: `Active Work Orders for ${ctxData.organisationName}: ${openWos.length} open (${urgent.length} P1/P2).\n` +
        (urgent.length > 0 ? urgent : openWos)
          .slice(0, 5)
          .map((w) => `• ${w.number} [${w.priority}] ${w.siteName}: ${w.title} (${w.slaRemaining})`)
          .join('\n'),
      citations,
      suggestedActions,
    };
  }

  // Default executive summary
  ctxData.sites.slice(0, 3).forEach((s) => {
    citations.push({
      type: 'SITE',
      ref: s.siteCode,
      label: `${s.name} (${s.status})`,
      href: `/clients/sites/${s.id}`,
    });
  });
  suggestedActions.push({
    actionType: 'MONTHLY_REPORT',
    title: 'Generate Monthly Estate Report',
    description: 'Compile an executive summary from live operational records.',
  });

  return {
    summaryText:
      `Authorised Portfolio Summary for ${ctxData.organisationName}:\n` +
      `• Sites: ${ctxData.sites.length}\n` +
      `• Open Work Orders: ${openWos.length}\n` +
      `• Compliance Flagged: ${flaggedCompliance.length}\n` +
      `• Predictive Asset Signals: ${ctxData.predictiveSignals.length}` +
      (ctxData.canViewCommercial
        ? `\n• Pending Quotes: ${ctxData.quotes.filter((qt) => ['PENDING_APPROVAL', 'CLIENT_REVIEW', 'SUBMITTED'].includes(qt.status)).length}`
        : ''),
    citations,
    suggestedActions,
  };
}

export async function POST(req: Request) {
  const auth = await requireApiAuth('ai:use');
  if (!auth.ok) {
    await recordSecurityEvent({
      eventType: 'ACCESS_DENIED',
      severity: 'WARN',
      ipAddress: getClientIp(req),
      details: { route: '/api/clients/ai-assistant', error: auth.error },
    });
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { ctx } = auth;
  const rl = checkRateLimit(`ai:${ctx.userId}`, 30, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'AI rate limit exceeded. Please wait a minute.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
    }

    // Server-side permission-aware retrieval (never trusts client-sent portfolioContext)
    const portfolio = await retrieveAuthorisedPortfolioContext(ctx);
    const deterministic = buildAuthorisedSummaryAndCitations(parsed.data.message, portfolio);

    const systemPrompt = `You are TAFM AI Estate Intelligence for ${portfolio.organisationName}.
Rules:
1. Cite ONLY the authorised records below (site names, work order numbers, asset tags, certificate refs).
2. Never invent numbers, costs, or records not present in the context.
3. Distinguish VERIFIED_FACT from STATISTICAL_PREDICTION.
4. Keep responses concise and executive-ready.

AUTHORISED PORTFOLIO CONTEXT:
${JSON.stringify(portfolio)}`;

    const aiRes = await invokeAiProvider({
      systemPrompt,
      userPrompt: parsed.data.message,
      promptVersion: PROMPT_VERSION,
      maxOutputTokens: 500,
    });

    const reply =
      aiRes.providerStatus === 'LIVE_MODEL' && aiRes.text
        ? aiRes.text
        : `[AI Service Unavailable — Authorised Data Summary]\n\n${deterministic.summaryText}`;

    if (!ctx.isDemo) {
      const sb = getServiceSupabaseClient();
      if (sb) {
        await sb.from('ai_interaction_logs').insert({
          organisation_id: ctx.organisationId,
          user_id: ctx.userId,
          feature: 'COPILOT',
          provider: aiRes.provider,
          model_version: aiRes.modelVersion,
          prompt_version: aiRes.promptVersion,
          prompt_text: parsed.data.message,
          response_json: { reply, providerStatus: aiRes.providerStatus },
          citations_json: deterministic.citations,
          tokens_used: aiRes.tokensUsed,
        });
      }
    }

    return NextResponse.json({
      reply,
      provider: aiRes.provider,
      providerStatus: aiRes.providerStatus,
      modelVersion: aiRes.modelVersion,
      promptVersion: aiRes.promptVersion,
      unavailableReason: aiRes.unavailableReason,
      citations: deterministic.citations,
      predictiveSignals: portfolio.predictiveSignals,
      suggestedActions: deterministic.suggestedActions,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process AI request' }, { status: 500 });
  }
}
