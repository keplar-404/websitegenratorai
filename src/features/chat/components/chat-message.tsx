"use client";

/**
 * components/chat-message.tsx
 * ────────────────────────────
 * SRP: renders exactly one chat message bubble.
 *
 * ISP: props declare only the fields this component actually uses —
 *   not the full LocalMessage object.
 *
 * LSP: no native element wrapped here, N/A.
 */

import { BotIcon, UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getFileIcon, formatFileSize } from "../utils";

export interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  attachments?: { name: string; size: number; type: string }[];
}

export function ChatMessage({
  role,
  content,
  timestamp,
  attachments,
}: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div
      className={cn(
        "flex gap-3 group",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "size-7 rounded-full flex items-center justify-center shrink-0 mt-0.5",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground border border-border"
        )}
      >
        {isUser ? (
          <UserIcon className="size-3.5" />
        ) : (
          <BotIcon className="size-3.5" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={cn(
          "flex flex-col gap-1 max-w-[85%]",
          isUser ? "items-end" : "items-start"
        )}
      >
        {/* Attachments */}
        {attachments && attachments.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-1">
            {attachments.map((att, i) => {
              const Icon = getFileIcon(att.type, att.name);
              return (
                <div
                  key={i}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-border bg-muted/40 text-xs text-foreground/70"
                >
                  <Icon className="size-3.5 text-primary shrink-0" />
                  <span className="truncate max-w-[120px]">{att.name}</span>
                  <span className="text-muted-foreground">
                    {formatFileSize(att.size)}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Text bubble */}
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-card border border-border text-foreground rounded-tl-sm"
          )}
        >
          {/* Lightweight markdown: **bold** and *italic* */}
          <span
            dangerouslySetInnerHTML={{
              __html: content
                .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                .replace(/\*(.+?)\*/g, "<em>$1</em>")
                .replace(/\n/g, "<br/>"),
            }}
          />
        </div>

        <span className="text-[10px] text-muted-foreground/50 px-1">
          {timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}
