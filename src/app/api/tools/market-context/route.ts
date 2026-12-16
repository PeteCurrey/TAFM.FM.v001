import { NextRequest, NextResponse } from 'next/server';

const DETERMINISTIC_CONTEXT: Record<string, Record<string, string>> = {
  capex: {
    high_risk:
      'Operating critical commercial building plant beyond expected service life compounds breakdown risk, parts obsolescence, and emergency replacement surcharges. A rolling 10-year CAPEX forecast replaces reactive crisis spending with tendered, board-approved renewals timed for seasonal shutdowns.',
    balanced_estate:
      'A balanced commercial portfolio requires forward lifecycle visibility to smooth capital spikes across rolling financial horizons. Structuring renewals against physical condition audits ensures capital is deployed where mechanical necessity dictates while planned maintenance protects remaining asset life.',
    modern_estate:
      'For recently commissioned mechanical and electrical plant, forward lifecycle planning locks in warranty milestones and mid-life component refurbishments years in advance, preventing maintenance backlogs from accumulating.',
  },
  roi: {
    default:
      'Reactive-only maintenance carries out-of-hours callout premiums, emergency parts surcharges, and tenant disruption. Moving to an asset-led SFG20 planned preventative maintenance programme reduces unexpected plant stoppages and preserves statutory compliance across the estate.',
  },
  ppm: {
    default:
      'Indicative annual PPM budgets vary by building complexity, plant density, and statutory regime coverage. Every TAFM proposal starts with a physical barcoded asset condition survey so fixed maintenance pricing reflects what is actually installed on site.',
  },
};

const cache = new Map<string, { text: string; source: string; expires: number }>();

async function queryGemini(prompt: string, apiKey: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 220 },
        }),
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text && text.length > 40 ? text : null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tool = searchParams.get('tool') || 'ppm';
  const profile = searchParams.get('profile') || 'balanced_estate';
  const cacheKey = `${tool}:${profile}`;

  const hit = cache.get(cacheKey);
  if (hit && hit.expires > Date.now()) {
    return NextResponse.json({ success: true, content: hit.text, source: 'CACHE_HIT' });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    const prompt = `Write one concise 85-word paragraph for UK commercial facilities management directors explaining operational planning for "${tool}" (profile: "${profile}"). Do not invent statistics, percentages, or pound figures. Plain British English, no em dashes.`;
    const aiText = await queryGemini(prompt, geminiKey);
    if (aiText) {
      cache.set(cacheKey, {
        text: aiText,
        source: 'GEMINI_2_5_FLASH',
        expires: Date.now() + 24 * 60 * 60 * 1000,
      });
      return NextResponse.json({
        success: true,
        content: aiText,
        source: 'GEMINI_2_5_FLASH',
      });
    }
  }

  const group = DETERMINISTIC_CONTEXT[tool] ?? DETERMINISTIC_CONTEXT.ppm;
  const content = group[profile] ?? group.default ?? Object.values(group)[0];

  return NextResponse.json({
    success: true,
    content,
    source: 'DETERMINISTIC',
  });
}
