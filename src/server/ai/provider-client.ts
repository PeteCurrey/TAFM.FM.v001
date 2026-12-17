export type AiProviderName = 'GEMINI' | 'OPENAI' | 'ANTHROPIC' | 'UNAVAILABLE';

export interface AiCompletionRequest {
  systemPrompt: string;
  userPrompt: string;
  promptVersion: string;
  maxOutputTokens?: number;
  temperature?: number;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface AiCompletionResult {
  provider: AiProviderName;
  providerStatus: 'LIVE_MODEL' | 'UNAVAILABLE';
  modelVersion: string;
  promptVersion: string;
  text: string | null;
  tokensUsed: number;
  unavailableReason?: string;
}

export async function invokeAiProvider(
  req: AiCompletionRequest
): Promise<AiCompletionResult> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (geminiKey) {
    const modelVersion = 'gemini-2.5-flash';
    try {
      const parts: Array<Record<string, unknown>> = [
        { text: `${req.systemPrompt}\n\nUSER REQUEST:\n${req.userPrompt}` },
      ];
      if (req.imageBase64) {
        const cleanB64 = req.imageBase64.includes(',')
          ? req.imageBase64.split(',')[1]
          : req.imageBase64;
        parts.push({
          inlineData: {
            mimeType: req.imageMimeType || 'image/jpeg',
            data: cleanB64,
          },
        });
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelVersion}:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: {
              temperature: req.temperature ?? 0.2,
              maxOutputTokens: req.maxOutputTokens ?? 600,
            },
          }),
          signal: controller.signal,
        }
      );
      clearTimeout(timer);

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        const tokensUsed = data?.usageMetadata?.totalTokenCount ?? 0;
        if (text) {
          return {
            provider: 'GEMINI',
            providerStatus: 'LIVE_MODEL',
            modelVersion,
            promptVersion: req.promptVersion,
            text,
            tokensUsed,
          };
        }
      }
      return {
        provider: 'UNAVAILABLE',
        providerStatus: 'UNAVAILABLE',
        modelVersion: 'none',
        promptVersion: req.promptVersion,
        text: null,
        tokensUsed: 0,
        unavailableReason: `Model provider returned HTTP ${res.status}.`,
      };
    } catch {
      return {
        provider: 'UNAVAILABLE',
        providerStatus: 'UNAVAILABLE',
        modelVersion: 'none',
        promptVersion: req.promptVersion,
        text: null,
        tokensUsed: 0,
        unavailableReason: 'Model provider request timed out or failed.',
      };
    }
  }

  return {
    provider: 'UNAVAILABLE',
    providerStatus: 'UNAVAILABLE',
    modelVersion: 'none',
    promptVersion: req.promptVersion,
    text: null,
    tokensUsed: 0,
    unavailableReason: 'No AI provider API key (GEMINI_API_KEY) is configured in the server environment.',
  };
}
