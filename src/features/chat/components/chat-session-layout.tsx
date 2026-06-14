"use client";

/**
 * components/chat-session-layout.tsx
 * ─────────────────────────────────────
 * SRP: composes the chat session page — nothing more.
 *
 * DIP: passes the AI service or mock into useChatSession depending
 *   on the toggle state — no other file needs to change to swap them.
 */

import { useEffect, useRef, useState } from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetClose,
  SheetTitle,
} from "@/components/ui/sheet";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import {
  CodeIcon,
  PanelRightIcon,
  XIcon,
} from "lucide-react";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";

import { ChatSidebar } from "./chat-sidebar";
import { ChatMessage } from "./chat-message";
import { TypingIndicator } from "./typing-indicator";
import { ChatInput } from "./chat-input";
import { OutputPanel } from "./output-panel";
import { OutputEmptyState } from "./output-empty-state";
import { useChatSession } from "../hooks/use-chat-session";
import { useClipboardCopy } from "../hooks/use-clipboard-copy";
import { useAIChatService } from "../hooks/use-ai-chat-service";
import { useChatStore } from "@/store/chat-store";
import { useAI } from "@/contexts/ai-context";
import { ChatHeader } from "./chat-header";

export function ChatSessionLayout({
  chatId,
  initialQuery,
}: {
  chatId: string;
  initialQuery?: string;
}) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const { copied, copy } = useClipboardCopy();
  const { sendMessage: aiSendMessage } = useAIChatService();
  const { isAIEnabled } = useAI(); // Read from global context

  const initData = useChatStore((state) => state.initData[chatId]);
  const query = initialQuery || initData?.query || "";
  const initialAttachments = initData?.attachments || [];

  const {
    messages,
    isTyping,
    outputCode,
    outputTitle,
    activeTab,
    setActiveTab,
    sendMessage,
    refreshOutput,
  } = useChatSession({
    initialQuery: query,
    initialAttachments,
    // Inject real AI when toggle is ON — mock when OFF (DIP)
    onSendMessage: isAIEnabled ? aiSendMessage : undefined,
  });

  // Auto-open mobile sheet only on small viewports when output is ready
  useEffect(() => {
    const handler = () => {
      if (window.innerWidth < 768) setMobileSheetOpen(true);
    };
    window.addEventListener("chat:output-ready", handler);
    return () => window.removeEventListener("chat:output-ready", handler);
  }, []);

  // Scroll to bottom on new messages / typing state change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Shared props for OutputPanel (desktop + mobile sheet)
  const outputPanelProps = {
    title: outputTitle,
    code: outputCode,
    activeTab,
    onTabChange: setActiveTab,
    onCopy: () => copy(outputCode),
    onRefresh: refreshOutput,
    copied,
  };

  // ── Shared chat input ──────────────────────────────────────────────────
  const chatInput = (
    <ChatInput
      onSend={(content, attachments) => sendMessage({ content, attachments })}
      className="px-4 pb-4 pt-2 border-t border-border shrink-0"
    />
  );

  return (
    <SidebarProvider defaultOpen={true}>
      <ChatSidebar />
      <SidebarInset className="flex flex-col h-screen overflow-hidden bg-background">

        {/* ── Top Bar ── */}
        <ChatHeader />

        {/* ── Desktop: resizable split ── */}
        <div className="hidden md:flex flex-1 min-h-0">
          <ResizablePanelGroup orientation="horizontal" className="h-full">
            <ResizablePanel id="chat-panel" defaultSize="50%" minSize="20%" maxSize="80%">
              <div className="flex flex-col h-full bg-background">
                <ScrollArea className="flex-1 min-h-0 px-4 py-5">
                  <div className="flex flex-col gap-5 w-full">
                    {messages.map((msg) => (
                      <ChatMessage
                        key={msg.id}
                        role={msg.role}
                        content={msg.content}
                        timestamp={msg.timestamp}
                        attachments={msg.attachments}
                      />
                    ))}
                    {isTyping && <TypingIndicator />}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
                {chatInput}
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle />

            <ResizablePanel id="output-panel" defaultSize="50%" minSize="20%" maxSize="80%">
              {outputCode ? (
                <OutputPanel {...outputPanelProps} />
              ) : (
                <OutputEmptyState />
              )}
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>

        {/* ── Mobile: messages → output card → input ── */}
        <div className="flex md:hidden flex-col flex-1 min-h-0 bg-background">
          <ScrollArea className="flex-1 min-h-0 px-4 py-5">
            <div className="flex flex-col gap-5">
              {messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  role={msg.role}
                  content={msg.content}
                  timestamp={msg.timestamp}
                  attachments={msg.attachments}
                />
              ))}
              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Output tap-card — pinned above input */}
          {outputCode && (
            <div className="px-4 pb-2 shrink-0">
              <button
                onClick={() => setMobileSheetOpen(true)}
                className="w-full flex items-center gap-3 p-3.5 rounded-2xl border border-border bg-card hover:bg-muted/50 active:scale-[0.98] transition-all duration-150 text-left group"
              >
                <div
                  className="size-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background:
                      "radial-gradient(circle at 38% 32%, color-mix(in oklch, var(--primary) 20%, var(--card)), var(--card))",
                    border: "1px solid var(--border)",
                  }}
                >
                  <CodeIcon className="size-5 text-primary/70" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{outputTitle}</p>
                  <p className="text-xs text-muted-foreground">Code · HTML</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-primary font-medium">View</span>
                  <PanelRightIcon className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </button>
            </div>
          )}

          {chatInput}

          {/* Bottom sheet for output panel */}
          <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
            <SheetContent
              side="bottom"
              showCloseButton={false}
              className="h-[92dvh] p-0 rounded-t-2xl border-t border-border bg-background flex flex-col"
            >
              <VisuallyHidden.Root>
                <SheetTitle>{outputTitle || "Code output"}</SheetTitle>
              </VisuallyHidden.Root>
              <div className="flex justify-center pt-3 pb-1 shrink-0">
                <div className="w-10 h-1 rounded-full bg-border" />
              </div>
              <div className="flex items-center justify-between px-4 pb-2 shrink-0">
                <span className="text-sm font-medium text-foreground" aria-hidden>
                  {outputTitle}
                </span>
                <SheetClose asChild>
                  <Button variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground hover:text-foreground">
                    <XIcon className="size-4" />
                  </Button>
                </SheetClose>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                {outputCode ? (
                  <OutputPanel {...outputPanelProps} />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8">
                    <CodeIcon className="size-8 text-primary/40" />
                    <p className="text-sm text-muted-foreground">No output yet</p>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>

      </SidebarInset>
    </SidebarProvider>
  );
}
