"use client";

/**
 * hooks/use-clipboard-copy.ts
 * ────────────────────────────
 * SRP: manages a timed "copied" state after writing to the clipboard.
 *
 * DIP: receives the text to copy as a parameter — it does not reach
 *   into any external state or ref directly.
 */

import { useState, useCallback } from "react";

export interface UseClipboardCopyReturn {
  copied: boolean;
  copy: (text: string) => Promise<void>;
}

export function useClipboardCopy(resetMs = 2000): UseClipboardCopyReturn {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), resetMs);
      } catch {
        /* clipboard unavailable — fail silently */
      }
    },
    [resetMs]
  );

  return { copied, copy };
}
