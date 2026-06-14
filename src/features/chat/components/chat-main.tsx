"use client";

/**
 * components/chat-main.tsx
 * ─────────────────────────
 * SRP: composes the home page — hero orb, heading, quick-action
 *   pills, and the chat input box. Nothing else.
 *
 * DIP: navigation is injected into <ChatInput> via `onSend`,
 *   so this component is not directly coupled to `useRouter`.
 *
 * OCP: adding a new quick action only requires a change in
 *   `constants.ts` — this file is untouched.
 */

import { useRouter } from "next/navigation";
import { SidebarInset } from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatInput } from "./chat-input";
import { ChatHeader } from "./chat-header";
import { QUICK_ACTIONS } from "../constants";
import type { AttachedFile } from "../types";
import { useChatStore } from "@/store/chat-store";

export function ChatMain() {
  const router = useRouter();
  const setInitData = useChatStore((state) => state.setInitData);

  const handleSend = (content: string, _attachments: AttachedFile[]) => {
    if (!content.trim() && _attachments.length === 0) return;
    const chatId =
      Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    setInitData(chatId, content.trim(), _attachments);
    router.push(`/chat/${chatId}`);
  };

  return (
    <SidebarInset className="flex flex-col h-screen overflow-hidden bg-background relative">
      {/* Subtle radial glow */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-20"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 0%, var(--primary) 0%, transparent 100%)",
        }}
      />

      {/* ── Top Bar ── */}
      <ChatHeader className="border-none bg-transparent backdrop-blur-none" />

      {/* ── Scrollable content ── */}
      <ScrollArea className="relative z-10 flex-1 min-h-0">
        <div className="flex flex-col items-center px-6 pt-[22vh] pb-16 gap-8">

          {/* Hero — orb + heading */}
          <div className="flex flex-col items-center gap-6 text-center">
            <div className="relative flex items-center justify-center">
              <div
                className="absolute rounded-full blur-3xl opacity-40 bg-primary"
                style={{ width: 140, height: 60, bottom: -16 }}
              />
              <div
                className="relative size-24 rounded-full shadow-2xl"
                style={{
                  background:
                    "radial-gradient(circle at 38% 32%, color-mix(in oklch, var(--primary) 30%, white 70%), var(--primary) 50%, color-mix(in oklch, var(--primary) 80%, black 20%))",
                  boxShadow:
                    "0 8px 40px color-mix(in oklch, var(--primary) 50%, transparent)",
                }}
              />
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground max-w-md leading-tight">
              Ready to Create Something New?
            </h1>
          </div>

          {/* Quick-action pills — OCP: driven by QUICK_ACTIONS constant */}
          <div className="flex flex-wrap justify-center gap-2.5">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.label}
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card hover:bg-muted/50 text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-150"
              >
                <action.icon className="size-4 shrink-0" />
                {action.label}
              </button>
            ))}
          </div>

          {/* Chat input */}
          <div className="w-full max-w-4xl">
            <ChatInput
              onSend={handleSend}
              placeholder="Ask Anything..."
              maxHeightPx={200}
            />
            <p className="text-center text-[11px] text-muted-foreground/50 mt-2.5">
              Supports images, PDFs, text, code files and more · Drag &amp; drop or click 📎
            </p>
          </div>

        </div>
      </ScrollArea>
    </SidebarInset>
  );
}
