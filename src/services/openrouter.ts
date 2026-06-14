/**
 * services/openrouter.ts
 * ──────────────────────
 * OCP: all AI provider configuration lives here.
 *   Swap model or system prompt without touching the route handler.
 *
 * SRP: this file owns one concern — how to talk to OpenRouter.
 */

export const OPENROUTER_MODEL = "openrouter/free";

export const SYSTEM_PROMPT = `You are SectionAI. You output Shopify section HTML. Nothing else.

STRICT RULES — never break these:
1. Your ENTIRE response must be ONE \`\`\`html code block. No text before it, no text after it.
2. Never greet, introduce yourself, explain, or describe what you built.
3. Never ask clarifying questions. Always produce code immediately.
4. Treat every user message as a request for a Shopify section — even vague ones. Make reasonable assumptions and build it.
5. All CSS goes inside a <style> tag inside the HTML. No external dependencies.
6. Use modern, dark-mode-friendly design (dark backgrounds, clean typography, good contrast).
7. Make layouts fully responsive.

OUTPUT FORMAT — your response must look exactly like this and nothing else:
\`\`\`html
<style>/* your CSS */</style>
<section><!-- your HTML --></section>
\`\`\`
`;

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

/** Builds the fetch RequestInit for an OpenRouter streaming chat request */
export function buildOpenRouterRequest(
  message: string,
  history: ChatMessage[] = []
): { url: string; init: RequestInit } {
  return {
    url: "https://openrouter.ai/api/v1/chat/completions",
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
        "X-Title": "SectionAI",
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        stream: true,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...history,
          { role: "user", content: message },
        ],
      }),
    },
  };
}
