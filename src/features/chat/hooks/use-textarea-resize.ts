"use client";

/**
 * hooks/use-textarea-resize.ts
 * ─────────────────────────────
 * SRP: the sole job is auto-resizing a textarea element
 *   whenever its value changes. Nothing else.
 */

import { useEffect, type RefObject } from "react";

export function useTextareaResize(
  ref: RefObject<HTMLTextAreaElement | null>,
  value: string,
  maxHeightPx = 160
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, maxHeightPx)}px`;
  }, [ref, value, maxHeightPx]);
}
