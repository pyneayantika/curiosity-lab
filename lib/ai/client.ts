import { z } from "zod";
import type { ChatMessage } from "./prompt";

/** The provider said "too many requests" (HTTP 429). */
export class AiBusyError extends Error {}
/** Any other provider problem: missing settings, timeout, bad response. */
export class AiError extends Error {}

const aiEnvSchema = z.object({
  AI_BASE_URL: z.url(),
  AI_MODEL: z.string().min(1),
  AI_API_KEY: z.string().min(1),
});

export type AiEnv = z.infer<typeof aiEnvSchema>;

/** Server-only AI settings. The provider can change by changing these, with no code change. */
export function readAiEnv(source: Record<string, string | undefined> = process.env): AiEnv | null {
  const parsed = aiEnvSchema.safeParse({
    AI_BASE_URL: source.AI_BASE_URL,
    AI_MODEL: source.AI_MODEL,
    AI_API_KEY: source.AI_API_KEY,
  });
  return parsed.success ? parsed.data : null;
}

const completionSchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string().nullable() }) })).min(1),
});

const TIMEOUT_MS = 20_000;

/**
 * Minimal OpenAI-compatible chat client (POST {AI_BASE_URL}/chat/completions).
 * Works with Gemini's OpenAI-compatible endpoint and other providers. Returns the raw text reply.
 */
export async function callChatModel(
  messages: ChatMessage[],
  env: AiEnv | null = readAiEnv(),
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  if (!env) {
    throw new AiError("AI settings are missing.");
  }
  let response: Response;
  try {
    response = await fetchImpl(`${env.AI_BASE_URL.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${env.AI_API_KEY}` },
      body: JSON.stringify({
        model: env.AI_MODEL,
        messages,
        response_format: { type: "json_object" },
        temperature: 0.4,
        max_tokens: 700,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new AiError("AI request failed.");
  }
  if (response.status === 429) {
    throw new AiBusyError("AI provider is busy.");
  }
  if (!response.ok) {
    throw new AiError(`AI provider returned ${response.status}.`);
  }
  const parsed = completionSchema.safeParse(await response.json().catch(() => null));
  const content = parsed.success ? parsed.data.choices[0]?.message.content : null;
  if (!content) {
    throw new AiError("AI reply was empty.");
  }
  return content;
}
