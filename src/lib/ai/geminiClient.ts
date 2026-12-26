/**
 * Centralized Gemini JSON API client for SHD BUILD LAB.
 *
 * Single source of truth for:
 * - Active Gemini Flash model fallback chain
 * - Automatic 1-time retry on transient HTTP 503 (high demand)
 * - JSON fence stripping & response parsing
 */

export const GEMINI_FLASH_MODELS = [
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
] as const;

export interface CallGeminiJsonOptions {
  apiKey: string;
  parts: Record<string, unknown>[];
  timeoutMs?: number;
  temperature?: number;
  models?: readonly string[];
  retry503DelayMs?: number;
}

export async function callGeminiJson<T>({
  apiKey,
  parts,
  timeoutMs = 35000,
  temperature = 0.1,
  models = GEMINI_FLASH_MODELS,
  retry503DelayMs = 1500,
}: CallGeminiJsonOptions): Promise<T> {
  let lastErr: Error = new Error('Gemini API call failed');

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature,
            },
          }),
          signal: AbortSignal.timeout(timeoutMs),
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          lastErr = new Error(`Gemini ${model} (${res.status}): ${errText.slice(0, 180)}`);
          if (res.status === 503 && attempt === 0) {
            await new Promise((r) => setTimeout(r, retry503DelayMs));
            continue;
          }
          break;
        }

        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          lastErr = new Error(`Gemini ${model} returned empty response`);
          break;
        }

        const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
        return JSON.parse(cleaned) as T;
      } catch (e) {
        lastErr = e instanceof Error ? e : new Error(String(e));
        break;
      }
    }
  }

  throw lastErr;
}
