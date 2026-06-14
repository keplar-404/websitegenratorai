"use client";

/**
 * components/chat-input.tsx
 * ──────────────────────────
 * SRP: owns the composed input box — textarea, file previews,
 *   drag-and-drop zone, and send/attach buttons.
 *
 * DIP: receives `onSend` and `onFileSelect` as injected callbacks —
 *   this component knows nothing about routing or AI calls.
 *
 * LSP: the hidden <input type="file"> forwards all standard file-input
 *   attributes that callers might need via `accept` and `multiple`.
 *
 * OCP: the placeholder text and maxHeight are configurable via props
 *   so new variants need no modification to this file.
 */

import { useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  ArrowUpIcon,
  PaperclipIcon,
  Sparkles,
  XIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAttachedFiles } from "../hooks/use-attached-files";
import { useTextareaResize } from "../hooks/use-textarea-resize";
import { getFileIcon, formatFileSize } from "../utils";
import { ACCEPTED_FILE_TYPES } from "../constants";
import type { AttachedFile } from "../types";


export interface ChatInputProps {
  /** Called when the user submits a message. */
  onSend: (content: string, attachments: AttachedFile[]) => void;
  placeholder?: string;
  /** Max textarea height in px before scroll kicks in */
  maxHeightPx?: number;
  /** Extra class for the outer wrapper */
  className?: string;
}

export function ChatInput({
  onSend,
  placeholder = "Ask Anything…",
  maxHeightPx = 160,
  className,
}: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { attachedFiles, handleFileSelect, handleRemoveFile, clearFiles } =
    useAttachedFiles();

  useTextareaResize(textareaRef, message, maxHeightPx);

  const canSend = message.trim().length > 0 || attachedFiles.length > 0;

  const handleSend = () => {
    if (!canSend) return;
    onSend(message, attachedFiles);
    setMessage("");
    clearFiles();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className={cn(className, isDragOver && "bg-primary/5")}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files) handleFileSelect(e.dataTransfer.files);
      }}
    >
      {/* Hidden file input — LSP: exposes standard file-input attributes */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ACCEPTED_FILE_TYPES}
        className="hidden"
        onChange={(e) => {
          if (e.target.files) {
            handleFileSelect(e.target.files);
            e.target.value = "";
          }
        }}
        id="chat-input-file"
      />

      <div
        className={cn(
          "rounded-2xl border bg-background shadow-sm transition-all duration-200 focus-within:border-primary/50 focus-within:shadow-md focus-within:shadow-primary/10",
          isDragOver
            ? "border-primary border-dashed bg-primary/5"
            : "border-border"
        )}
      >
        {/* Attached file chips */}
        {attachedFiles.length > 0 && (
          <div className="flex flex-wrap gap-2 px-4 pt-3 pb-1">
            {attachedFiles.map(({ file, id, preview }) => {
              const Icon = getFileIcon(file.type, file.name);
              return (
                <div
                  key={id}
                  className="group relative flex items-center gap-2 pl-2.5 pr-7 py-1.5 rounded-lg border border-border bg-muted/40 text-xs text-foreground/80 max-w-[200px]"
                >
                  {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={preview}
                      alt={file.name}
                      className="size-5 rounded object-cover shrink-0"
                    />
                  ) : (
                    <Icon className="size-4 shrink-0 text-primary" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-medium leading-tight">
                      {file.name}
                    </p>
                    <p className="text-muted-foreground leading-tight">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRemoveFile(id)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 size-4 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    <XIcon className="size-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Input row */}
        <div className="flex items-end gap-3 px-4 py-4">
          <Sparkles className="size-5 text-primary mb-1 shrink-0" />

          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isDragOver ? "Drop files here…" : placeholder}
            className="flex-1 min-h-[28px] max-h-[200px] resize-none border-0 bg-transparent pt-0.5 px-0 pb-0 text-base text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none leading-relaxed scrollbar-none [&::-webkit-scrollbar]:hidden"
            rows={1}
          />

          {/* Right-side actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:text-foreground rounded-full relative"
              onClick={() => fileInputRef.current?.click()}
              title="Attach files (images, PDFs, text, code…)"
            >
              <PaperclipIcon className="size-4" />
              {attachedFiles.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 size-3.5 flex items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground leading-none">
                  {attachedFiles.length}
                </span>
              )}
            </Button>

            <Button
              size="icon"
              disabled={!canSend}
              onClick={handleSend}
              className={cn(
                "size-8 rounded-full transition-all duration-200 shrink-0",
                canSend
                  ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/25"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              )}
            >
              <ArrowUpIcon className="size-4" />
            </Button>
          </div>
        </div>

        {/* Drag overlay hint */}
        {isDragOver && (
          <div className="px-4 pb-3 text-center text-xs text-primary font-medium animate-pulse">
            Drop your files to attach them
          </div>
        )}
      </div>
    </div>
  );
}
