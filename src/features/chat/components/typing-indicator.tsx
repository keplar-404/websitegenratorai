"use client";

/**
 * components/typing-indicator.tsx
 * ─────────────────────────────────
 * SRP: renders only the three-dot bouncing animation that signals
 *   the AI is composing a reply. Zero props needed — pure display.
 */

import { BotIcon } from "lucide-react";

export function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="size-7 rounded-full flex items-center justify-center bg-muted border border-border">
        <BotIcon className="size-3.5 text-muted-foreground" />
      </div>
      <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5 items-center">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-2 rounded-full bg-primary/60 animate-bounce"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
