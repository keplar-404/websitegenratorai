import { ChatSidebar } from "@/features/chat/components/chat-sidebar";
import { ChatMain } from "@/features/chat/components/chat-main";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function Home() {
  return (
    <SidebarProvider defaultOpen={true}>
      <ChatSidebar />
      <ChatMain />
    </SidebarProvider>
  );
}
