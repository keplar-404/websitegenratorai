"use client";

/**
 * hooks/use-chat-session.ts
 * ─────────────────────────
 * SRP: owns the full conversation state for one chat session.
 *
 * DIP: accepts `onSendMessage` as an injected function — defaults to
 *   the mock, but callers can inject `useAIChatService().sendMessage`
 *   to go live without touching this hook.
 *
 * Streaming support: if `onSendMessage` calls `onChunk` during its
 *   execution, messages are updated token-by-token in real time.
 *   If it doesn't call `onChunk`, the full `content` return value is
 *   added as a single message (mock / non-streaming path).
 */

import { useState, useEffect, useCallback } from "react";
import type { LocalMessage, OutputTab, AttachedFile, SendMessageOptions } from "../types";
import { generateId } from "../utils";
import { getMockResponse, MOCK_CODE } from "../constants";

// ── Types ──────────────────────────────────────────────────────────────────

export interface UseChatSessionOptions {
  initialQuery: string;
  initialAttachments?: AttachedFile[];
  /** Inject a real send fn here; defaults to the mock. */
  onSendMessage?: (opts: SendMessageOptions) => Promise<{
    content: string;
    outputCode: string;
    outputTitle: string;
  }>;
}

export interface UseChatSessionReturn {
  messages: LocalMessage[];
  isTyping: boolean;
  outputCode: string;
  outputTitle: string;
  activeTab: OutputTab;
  setActiveTab: (tab: OutputTab) => void;
  sendMessage: (opts: { content: string; attachments: AttachedFile[] }) => void;
  refreshOutput: () => void;
}

// ── Default mock (DIP: swappable) ──────────────────────────────────────────

async function defaultSendMessage({ content }: SendMessageOptions) {
  // Simulate network latency
  await new Promise<void>((r) => setTimeout(r, 1800));
  return {
    content: getMockResponse(content || "attached files"),
    outputCode: MOCK_CODE,
    outputTitle: "Product meta bar",
  };
}

// ── Hook ───────────────────────────────────────────────────────────────────

export function useChatSession({
  initialQuery,
  initialAttachments = [],
  onSendMessage = defaultSendMessage,
}: UseChatSessionOptions): UseChatSessionReturn {
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [outputCode, setOutputCode] = useState("");
  const [outputTitle, setOutputTitle] = useState("Product meta bar");
  const [activeTab, setActiveTab] = useState<OutputTab>("code");

  /**
   * Core send logic — handles both streaming (onChunk) and non-streaming.
   * Streaming: onChunk is called per token → message updated live.
   * Non-streaming: full content returned → message added at end.
   */
  const processResponse = useCallback(
    async (content: string, attachments: AttachedFile[]) => {
      const streamingId = generateId();
      let streaming = false;

      try {
        const result = await onSendMessage({
          content,
          attachments,
          onChunk: (chunk: string) => {
            if (!streaming) {
              // First token: hide typing indicator, create the message
              streaming = true;
              setIsTyping(false);
              setMessages((prev) => [
                ...prev,
                {
                  id: streamingId,
                  role: "assistant" as const,
                  content: chunk,
                  timestamp: new Date(),
                },
              ]);
            } else {
              // Subsequent tokens: append to existing message
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === streamingId
                    ? { ...m, content: m.content + chunk }
                    : m
                )
              );
            }
          },
        });

        // Non-streaming path: add message all at once
        if (!streaming && result.content) {
          setIsTyping(false);
          setMessages((prev) => [
            ...prev,
            {
              id: generateId(),
              role: "assistant" as const,
              content: result.content,
              timestamp: new Date(),
            },
          ]);
        } else if (streaming) {
          setIsTyping(false);
          // Replace the streamed placeholder (e.g. "⚡ Generating…") with the
          // final confirmation message returned by onSendMessage
          if (result.content) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === streamingId
                  ? { ...m, content: result.content }
                  : m
              )
            );
          }
        }

        // Update output panel if code was generated
        if (result.outputCode) {
          setOutputCode(result.outputCode);
          setOutputTitle(result.outputTitle || "Generated section");
          setActiveTab("code");
          // Layout decides whether to act (e.g. open mobile sheet)
          window.dispatchEvent(new CustomEvent("chat:output-ready"));
        }
      } catch (err) {
        console.error("[useChatSession] processResponse error:", err);
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: generateId(),
            role: "assistant" as const,
            content:
              "Sorry, something went wrong. Please try again or switch to Mock mode.",
            timestamp: new Date(),
          },
        ]);
      }
    },
    [onSendMessage]
  );

  // Seed the conversation with the initial query
  useEffect(() => {
    if (!initialQuery && initialAttachments.length === 0) return;

    const userMsg: LocalMessage = {
      id: generateId(),
      role: "user",
      content: initialQuery || "(attached files)",
      attachments: initialAttachments.map(({ file }) => ({
        name: file.name,
        size: file.size,
        type: file.type,
      })),
      timestamp: new Date(),
    };
    setMessages([userMsg]);

    const seedTimer = setTimeout(() => {
      setIsTyping(true);
      processResponse(initialQuery || "attached files", initialAttachments);
    }, 400);

    return () => clearTimeout(seedTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Send a new message from the user
  const sendMessage = useCallback(
    ({ content, attachments }: { content: string; attachments: AttachedFile[] }) => {
      const trimmed = content.trim();
      if (!trimmed && attachments.length === 0) return;

      const userMsg: LocalMessage = {
        id: generateId(),
        role: "user",
        content: trimmed || "(attached files)",
        attachments: attachments.map(({ file }) => ({
          name: file.name,
          size: file.size,
          type: file.type,
        })),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      processResponse(trimmed || "attached files", attachments);
    },
    [processResponse]
  );

  const refreshOutput = useCallback(() => {
    setOutputCode("");
    setTimeout(() => setOutputCode(MOCK_CODE), 300);
  }, []);

  return {
    messages,
    isTyping,
    outputCode,
    outputTitle,
    activeTab,
    setActiveTab,
    sendMessage,
    refreshOutput,
  };
}
