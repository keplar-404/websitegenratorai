"use client";

/**
 * components/output-panel.tsx
 * ────────────────────────────
 * SRP: renders the right-hand code/preview panel.
 *
 * ISP: does NOT receive `chatId` — that was an unused prop on the old
 *   `RightPanel`. Props declare only what this component actually uses.
 *
 * OCP: callers control copy/refresh/tab behaviour via injected callbacks;
 *   this component never needs to be modified to change those behaviours.
 */

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  CodeIcon,
  CopyIcon,
  EyeIcon,
  RefreshCwIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { OutputTab } from "../types";

export interface OutputPanelProps {
  title: string;
  code: string;
  activeTab: OutputTab;
  onTabChange: (tab: OutputTab) => void;
  onCopy: () => void;
  onRefresh: () => void;
  copied: boolean;
}

export function OutputPanel({
  title,
  code,
  activeTab,
  onTabChange,
  onCopy,
  onRefresh,
  copied,
}: OutputPanelProps) {
  const [copyTooltipOpen, setCopyTooltipOpen] = useState(false);

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-sm">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground transition-colors font-medium"
          >
            Section create
          </Link>
          <ChevronRightIcon className="size-3.5 text-muted-foreground/50" />
          <span className="text-foreground font-medium truncate max-w-[180px]">
            {title}
          </span>
          <ChevronDownIcon className="size-3.5 text-muted-foreground/50" />
        </div>

        {/* Tab switcher + actions */}
        <div className="flex items-center gap-2">
          {/* Tab pills */}
          <div className="flex items-center gap-0.5 bg-muted/60 rounded-lg p-0.5">
            <button
              onClick={() => onTabChange("code")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                activeTab === "code"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <CodeIcon className="size-3.5" />
              Code
            </button>
            <button
              onClick={() => onTabChange("preview")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                activeTab === "preview"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <EyeIcon className="size-3.5" />
              Preview
            </button>
          </div>

          {/* Action buttons */}
          {/* Always controlled — avoids controlled↔uncontrolled warning */}
          <Tooltip
            open={copied || copyTooltipOpen}
            onOpenChange={(open) => {
              // Only let Radix control hover when we're not showing "Copied!"
              if (!copied) setCopyTooltipOpen(open);
            }}
          >
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
                onClick={onCopy}
              >
                <CopyIcon
                  className={cn(
                    "size-4 transition-colors",
                    copied && "text-primary"
                  )}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {copied ? "Copied!" : "Copy"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
                onClick={onRefresh}
              >
                <RefreshCwIcon className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Regenerate</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === "code" ? (
          <ScrollArea className="h-full">
            <pre className="p-5 text-xs font-mono text-foreground/85 leading-relaxed whitespace-pre-wrap wrap-break-word">
              <code>{code}</code>
            </pre>
          </ScrollArea>
        ) : (
          <iframe
            key={code.slice(0, 60)}
            srcDoc={code}
            className="w-full h-full border-0"
            title="Preview"
            sandbox="allow-scripts allow-same-origin"
          />
        )}
      </div>
    </div>
  );
}
