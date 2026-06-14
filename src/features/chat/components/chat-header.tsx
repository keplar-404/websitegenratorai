import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SettingsIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ChatHeader({ className }: { className?: string }) {
  return (
    <header
      className={cn(
        "relative z-10 flex items-center justify-between px-5 py-3 shrink-0 border-b border-border bg-background/80 backdrop-blur-sm",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <SidebarTrigger className="-ml-1 [&_svg]:size-5" />
        <Select defaultValue="chatgpt-4">
          <SelectTrigger className="h-9 w-auto gap-2 px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors text-sm font-medium text-foreground/80 focus:ring-0 focus:ring-offset-0">
            <SelectValue placeholder="Select a model" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="chatgpt-4">ChatGPT v4.0</SelectItem>
              <SelectItem value="chatgpt-3.5">ChatGPT v3.5</SelectItem>
              <SelectItem value="claude-3.5">Claude 3.5 Sonnet</SelectItem>
              <SelectItem value="gemini-1.5">Gemini 1.5 Pro</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="h-9 px-4 text-sm gap-2 rounded-xl">
              <SettingsIcon className="size-4" />
              Configuration
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Configuration</DialogTitle>
              <DialogDescription>
                Enter your API key below to configure the application.
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center space-x-2">
              <Input placeholder="sk-..." type="password" />
              <Button type="submit">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
