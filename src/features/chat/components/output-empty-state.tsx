"use client";

/**
 * components/output-empty-state.tsx
 * ───────────────────────────────────
 * SRP: renders the placeholder shown in the output panel
 *   before any code has been generated.
 */

import { CodeIcon } from "lucide-react";

export function OutputEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8 bg-background">
      <div
        className="size-16 rounded-2xl flex items-center justify-center"
        style={{
          background:
            "radial-gradient(circle at 38% 32%, color-mix(in oklch, var(--primary) 20%, var(--card)), var(--card))",
          border: "1px solid var(--border)",
        }}
      >
        <CodeIcon className="size-7 text-primary/60" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground/70">
          Output will appear here
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Send a message to generate code or preview
        </p>
      </div>
    </div>
  );
}
