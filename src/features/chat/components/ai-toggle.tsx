"use client";

/**
 * components/ai-toggle.tsx
 * ─────────────────────────
 * SRP: floating toggle — reads/writes global AI mode. Nothing else.
 *
 * LSP: extends ButtonHTMLAttributes so callers can pass any standard
 *   button prop (className override, data-*, style, tabIndex…)
 *   without modifying this component.
 *
 * OCP: callers extend appearance via props — no internal branching needed.
 */

import type { ButtonHTMLAttributes } from "react";
import { BotIcon, ZapIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAI } from "@/contexts/ai-context";

type AIToggleProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick" | "aria-pressed" | "aria-label"
>;

export function AIToggle({ className, ...rest }: AIToggleProps) {
  const { isAIEnabled, setAIEnabled } = useAI();

  return (
    <button
      id="ai-toggle"
      onClick={() => setAIEnabled(!isAIEnabled)}
      aria-pressed={isAIEnabled}
      aria-label={isAIEnabled ? "Disable live AI" : "Enable live AI"}
      className={cn(
        "fixed bottom-30 md:bottom-6 right-4 md:right-6 z-50",
        "flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border",
        "text-xs font-semibold transition-all duration-300 select-none",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        isAIEnabled
          ? [
              "bg-primary text-primary-foreground border-primary/30",
              "shadow-lg shadow-primary/30 scale-105",
            ]
          : [
              "bg-card/80 backdrop-blur-sm text-muted-foreground border-border",
              "hover:border-primary/40 hover:text-foreground hover:scale-[1.02]",
              "shadow-md",
            ],
        className   // caller can override any class
      )}
      {...rest}
    >
      {isAIEnabled && (
        <span
          aria-hidden
          className="absolute inset-0 rounded-2xl bg-primary/20 animate-pulse pointer-events-none"
        />
      )}

      <span className="relative flex items-center gap-2">
        {isAIEnabled ? (
          <ZapIcon className="size-3.5 fill-current shrink-0" />
        ) : (
          <BotIcon className="size-3.5 shrink-0" />
        )}

        <span>{isAIEnabled ? "AI: Live" : "AI: Mock"}</span>

        <span
          aria-hidden
          className={cn(
            "w-8 h-4 rounded-full relative shrink-0 transition-colors duration-300",
            isAIEnabled ? "bg-primary-foreground/25" : "bg-muted"
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 size-3 rounded-full transition-all duration-300",
              isAIEnabled
                ? "left-4 bg-primary-foreground"
                : "left-0.5 bg-muted-foreground/60"
            )}
          />
        </span>
      </span>
    </button>
  );
}
