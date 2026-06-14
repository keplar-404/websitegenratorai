/**
 * features/chat/types.ts
 * ─────────────────────────
 * Local type definitions for the Chat feature UI layer.
 * These are distinct from the API-level types in `@/types/chat`.
 */

export type OutputTab = "code" | "preview";

export type AttachedFile = {
  file: File;
  id: string;
  /** Object URL, only set for image/* files */
  preview?: string;
};

/** Lightweight local message shape used by the UI session */
export type LocalMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: { name: string; size: number; type: string }[];
  timestamp: Date;
};

/** Options passed to onSendMessage — includes optional streaming callback */
export interface SendMessageOptions {
  content: string;
  attachments: AttachedFile[];
  /** Called with each streaming token. If used, `content` in the return value is ignored. */
  onChunk?: (chunk: string) => void;
}

