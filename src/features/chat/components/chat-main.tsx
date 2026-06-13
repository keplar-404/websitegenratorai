"use client";

import { useState, useRef, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ArrowUpIcon,
  BrainCircuitIcon,
  ChevronDownIcon,
  FileTextIcon,
  ImageIcon,
  PaperclipIcon,
  SettingsIcon,
  UploadIcon,
  Sparkles,
} from "lucide-react";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const quickActions = [
  { label: "Create Image", icon: ImageIcon },
  { label: "Brainstorm", icon: BrainCircuitIcon },
  { label: "Make a plan", icon: FileTextIcon },
];

export function ChatMain() {
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [message]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
    }
  };

  return (
    <SidebarInset className="flex flex-col h-screen overflow-hidden bg-background relative">
      {/* Subtle radial glow using the primary color */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-20"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 0%, var(--primary) 0%, transparent 100%)",
        }}
      />

      {/* ── Top Bar ── */}
      <header className="relative z-10 flex items-center justify-between px-5 py-3 shrink-0">
        <div className="flex items-center gap-2">
          <SidebarTrigger className="-ml-1" />
          <button className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors text-sm font-medium text-foreground/80">
            ChatGPT v4.0
            <ChevronDownIcon className="size-4 text-muted-foreground" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-9 px-4 text-sm gap-2 rounded-xl">
            <SettingsIcon className="size-4" />
            Configuration
          </Button>
          <Button variant="outline" size="sm" className="h-9 px-4 text-sm gap-2 rounded-xl">
            <UploadIcon className="size-4" />
            Export
          </Button>
        </div>
      </header>

      {/* ── Scrollable Content ── */}
      <ScrollArea className="relative z-10 flex-1 min-h-0">
        <div className="flex flex-col items-center px-6 pt-[22vh] pb-16 gap-8">

          {/* ── Hero – Orb + Heading ── */}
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

          {/* ── Quick Action Pills ── */}
          <div className="flex flex-wrap justify-center gap-2.5">
            {quickActions.map((action) => (
              <button
                key={action.label}
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card hover:bg-muted/50 text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-150"
              >
                <action.icon className="size-4 shrink-0" />
                {action.label}
              </button>
            ))}
          </div>

          {/* ── Chat Input Box ── */}
          <div className="w-full max-w-4xl">
            <div className="rounded-2xl border border-border bg-background shadow-sm transition-all duration-200 focus-within:border-primary/50 focus-within:shadow-md focus-within:shadow-primary/10">
              {/* Single row: sparkle | textarea | paperclip + send */}
              <div className="flex items-end gap-3 px-4 py-4">
                <Sparkles className="size-5 text-primary mb-1 shrink-0" />

                <Textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Anything..."
                  className="flex-1 min-h-[28px] max-h-[200px] resize-none border-0 bg-transparent pt-0.5 px-0 pb-0 text-base text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none leading-relaxed scrollbar-none [&::-webkit-scrollbar]:hidden"
                  rows={1}
                />

                {/* Right-side actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-foreground rounded-full"
                  >
                    <PaperclipIcon className="size-4" />
                  </Button>

                  <Button
                    size="icon"
                    disabled={!message.trim()}
                    className={cn(
                      "size-8 rounded-full transition-all duration-200 shrink-0",
                      message.trim()
                        ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/25"
                        : "bg-muted text-muted-foreground cursor-not-allowed"
                    )}
                  >
                    <ArrowUpIcon className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </ScrollArea>
    </SidebarInset>
  );
}
