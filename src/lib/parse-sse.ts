/**
 * lib/parse-sse.ts
 * ─────────────────
 * SRP: pure functions for parsing OpenAI-compatible SSE streams.
 * No side effects, no React, no state — fully unit-testable.
 */

export interface SSEParseResult {
  /** Complete lines from this chunk */
  lines: string[];
  /** Incomplete line fragment to carry forward to the next chunk */
  remaining: string;
}

/**
 * Splits a raw SSE chunk into complete lines, carrying any incomplete
 * trailing fragment in `remaining` so it can be prepended to the next chunk.
 */
export function parseSSEChunk(buffer: string, chunk: string): SSEParseResult {
  const combined = buffer + chunk;
  const parts = combined.split("\n");
  const remaining = parts.pop() ?? "";
  return { lines: parts, remaining };
}

/**
 * Extracts the text delta from a single `data: {...}` SSE line.
 * Returns an empty string for non-data lines, `[DONE]`, or parse errors.
 */
export function extractOpenAIDelta(line: string): string {
  if (!line.startsWith("data: ")) return "";
  const data = line.slice(6).trim();
  if (data === "[DONE]") return "";
  try {
    const parsed = JSON.parse(data);
    return parsed.choices?.[0]?.delta?.content ?? "";
  } catch {
    return "";
  }
}
