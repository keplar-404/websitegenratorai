"use client";

/**
 * hooks/use-ai-chat-service.ts
 * ─────────────────────────────
 * SRP: orchestrates the AI request — nothing more.
 *   SSE parsing → @/lib/parse-sse
 *   Code extraction → ../utils
 *   API config → @/services/openrouter (server-side)
 *
 * DIP: returns an `onSendMessage` compatible with `useChatSession`.
 *   Swap this into any session hook without touching other files.
 *
 * ISP: `sendMessage` only uses `content` and `onChunk` from
 *   `SendMessageOptions` — it ignores `attachments` explicitly.
 */

import { useCallback } from "react";
import { parseSSEChunk, extractOpenAIDelta } from "@/lib/parse-sse";
import { extractCodeBlock, isCodeOnlyResponse } from "../utils";
import type { SendMessageOptions } from "../types";

type SendResult = {
  content: string;
  outputCode: string;
  outputTitle: string;
};

export function useAIChatService() {
  const sendMessage = useCallback(
    async ({ content, onChunk }: SendMessageOptions): Promise<SendResult> => {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content }),
      });

      if (!response.ok) {
        throw new Error(`AI request failed: ${response.status}`);
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";
      let buffer = "";
      let codeBubbleShown = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const raw = decoder.decode(value, { stream: true });
        const { lines, remaining } = parseSSEChunk(buffer, raw);
        buffer = remaining;

        for (const line of lines) {
          const token = extractOpenAIDelta(line);
          if (!token) continue;

          fullContent += token;

          // Code-only response: show a single status placeholder, suppress raw code
          if (isCodeOnlyResponse(fullContent)) {
            if (!codeBubbleShown && onChunk) {
              onChunk("⚡ Generating section…");
              codeBubbleShown = true;
            }
          } else {
            // Plain text (fallback if model ignores the system prompt)
            onChunk?.(token);
          }
        }
      }

      const outputCode = extractCodeBlock(fullContent);
      const finalContent = outputCode
        ? "✅ Section generated — check the output panel →"
        : fullContent;

      return {
        content: finalContent,
        outputCode,
        outputTitle: outputCode ? "Generated section" : "",
      };
    },
    []
  );

  return { sendMessage };
}
