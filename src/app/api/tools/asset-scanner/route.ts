import { NextResponse } from 'next/server';
import { z } from 'zod';
import { SFG20_ASSETS, type Sfg20AssetDef } from '@/lib/tools/tafm-taxonomies';

const ScannerRequestSchema = z.object({
  filename: z.string().min(1),
  fileType: z.enum(['image', 'pdf', 'text']),
  mimeType: z.string().optional(),
  base64Data: z.string().optional(),
  textContent: z.string().optional(),
});

interface ExtractedAssetJson {
  assetType: string | null;
  manufacturer: string | null;
  model: string | null;
  serialNumber: string | null;
  confidenceScore: number;
  flaggedIssues: string[];
  technicalSpecs: {
    capacity: string | null;
    voltage: string | null;
    refrigerant: string | null;
  };
}

function matchSfg20Asset(corpus: string): Sfg20AssetDef | null {
  const lower = corpus.toLowerCase();
  let best: Sfg20AssetDef | null = null;
  let bestScore = 0;

  for (const asset of SFG20_ASSETS) {
    let score = 0;
    if (lower.includes(asset.name.toLowerCase())) score += 40;
    for (const kw of asset.keywords) {
      if (lower.includes(kw.toLowerCase())) score += 15;
    }
    if (score > bestScore) {
      bestScore = score;
      best = asset;
    }
  }
  return bestScore > 0 ? best : null;
}

const EXTRACTION_PROMPT = `You are TAFM's Senior Plant & Asset Extraction Specialist.
Examine the uploaded plant nameplate photo, equipment label, or compliance certificate (EICR, Gas Safety, Fire Alarm, LOLER, Legionella) and extract technical metadata without fabricating anything.

Rules:
1. If manufacturer, model, or serialNumber is NOT clearly legible, return null. Never invent or guess.
2. Record rated capacity, voltage, or refrigerant if visible.
3. If an inspection date or certificate expiry appears overdue, add a factual note to flaggedIssues.
4. Return strictly valid JSON:
{
  "assetType": "string or null",
  "manufacturer": "string or null",
  "model": "string or null",
  "serialNumber": "string or null",
  "confidenceScore": 0,
  "flaggedIssues": ["string"],
  "technicalSpecs": { "capacity": "string or null", "voltage": "string or null", "refrigerant": "string or null" }
}`;

async function runGeminiExtraction(
  base64Data: string,
  mimeType: string,
  textHint: string,
  apiKey: string
): Promise<ExtractedAssetJson | null> {
  const parts: Array<Record<string, unknown>> = [{ text: EXTRACTION_PROMPT }];
  if (textHint.trim()) {
    parts.push({ text: `Additional context from user: ${textHint.slice(0, 2000)}` });
  }
  if (base64Data) {
    const cleanB64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    parts.push({
      inlineData: {
        mimeType: mimeType || 'image/jpeg',
        data: cleanB64,
      },
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    if (!res.ok) return null;

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const parsed = JSON.parse(rawText) as ExtractedAssetJson;
    return parsed;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

export async function POST(request: Request) {
  const started = Date.now();
  try {
    const body = await request.json();
    const parsed = ScannerRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid file or equipment description.' },
        { status: 400 }
      );
    }

    const { filename, fileType, mimeType, base64Data, textContent } = parsed.data;
    const geminiKey = process.env.GEMINI_API_KEY;
    let extracted: ExtractedAssetJson | null = null;
    let engineUsed: 'GEMINI_2_5_FLASH' | 'DETERMINISTIC_SFG20' = 'DETERMINISTIC_SFG20';

    if (geminiKey && (base64Data || textContent)) {
      extracted = await runGeminiExtraction(
        base64Data || '',
        mimeType || (fileType === 'pdf' ? 'application/pdf' : 'image/jpeg'),
        textContent || filename,
        geminiKey
      );
      if (extracted) {
        engineUsed = 'GEMINI_2_5_FLASH';
      }
    }

    const searchCorpus = [
      filename,
      textContent || '',
      extracted?.assetType || '',
      extracted?.manufacturer || '',
      extracted?.model || '',
    ].join(' ');

    const matched = matchSfg20Asset(searchCorpus);

    const fallbackExtracted: ExtractedAssetJson = extracted ?? {
      assetType: matched ? matched.name : null,
      manufacturer: null,
      model: null,
      serialNumber: null,
      confidenceScore: matched ? 72 : 25,
      flaggedIssues: geminiKey
        ? []
        : [
            'AI vision extraction ran in deterministic SFG20 keyword mode (configure GEMINI_API_KEY for live nameplate OCR).',
          ],
      technicalSpecs: {
        capacity: null,
        voltage: null,
        refrigerant: null,
      },
    };

    const confidenceBucket =
      fallbackExtracted.confidenceScore >= 85
        ? 'high'
        : fallbackExtracted.confidenceScore >= 50
        ? 'medium'
        : 'low';

    return NextResponse.json({
      success: true,
      engineUsed,
      processingTimeMs: Date.now() - started,
      confidenceBucket,
      extracted: fallbackExtracted,
      matchedAsset: matched,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Asset scanner processing failed.' },
      { status: 500 }
    );
  }
}
