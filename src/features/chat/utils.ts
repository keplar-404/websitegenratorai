/**
 * features/chat/utils.ts
 * ──────────────────────
 * Pure, side-effect-free utilities for the Chat feature.
 *
 * ISP note: each function declares only the arguments it actually uses.
 * e.g. getFileIcon takes `type` and `name` — not a whole `File` object.
 */

import {
  FileCodeIcon,
  FileIcon,
  FileImageIcon,
  FileTextIcon,
} from "lucide-react";

/** Returns the appropriate Lucide icon component for a given file. */
export function getFileIcon(type: string, name: string) {
  if (type.startsWith("image/")) return FileImageIcon;
  if (type.startsWith("text/") || /\.(md|mdx|txt|csv)$/i.test(name))
    return FileTextIcon;
  if (
    /\.(js|jsx|ts|tsx|py|rb|go|rs|java|cpp|c|h|css|html|xml|yaml|yml|toml|sh|bash|sql|json)$/i.test(
      name
    )
  )
    return FileCodeIcon;
  if (type === "application/pdf") return FileIcon;
  return FileIcon;
}

/** Human-readable file size string. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Generates a short random alphanumeric ID. */
export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/**
 * Extracts the inner content of the first ```html / ```liquid / ``` block.
 * Returns an empty string when no code block is found.
 */
export function extractCodeBlock(text: string): string {
  const match = text.match(/```(?:html|liquid|css)?\n?([\s\S]*?)```/);
  return match ? match[1].trim() : "";
}

/**
 * Returns true if `text` is (or has started becoming) a code-only response
 * — i.e. the response begins with a code fence after trimming.
 * Used to suppress raw markdown tokens from the chat bubble.
 */
export function isCodeOnlyResponse(text: string): boolean {
  return text.trimStart().startsWith("```");
}

