import { NextRequest } from "next/server";
import { buildOpenRouterRequest } from "@/services/openrouter";

/**
 * POST /api/chat
 * ──────────────
 * SRP: only orchestrates — validate, build, proxy.
 * All AI configuration lives in @/services/openrouter.
 */
export async function POST(req: NextRequest) {
  try {
    const { message, history = [] } = await req.json();

    if (!process.env.OPENROUTER_API_KEY) {
      return new Response("OPENROUTER_API_KEY not set", { status: 500 });
    }

    const { url, init } = buildOpenRouterRequest(message, history);
    const upstream = await fetch(url, init);

    if (!upstream.ok) {
      const body = await upstream.text();
      console.error("[/api/chat] OpenRouter error:", upstream.status, body);
      return new Response("AI service error", { status: 502 });
    }

    // Pass the SSE stream straight through — no buffering
    return new Response(upstream.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("[/api/chat] Unexpected error:", err);
    return new Response("Internal server error", { status: 500 });
  }
}
