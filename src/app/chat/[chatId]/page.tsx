import { ChatSessionLayout } from "@/features/chat/components/chat-session-layout";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ chatId: string }>;
}) {
  const { chatId } = await params;

  return <ChatSessionLayout chatId={chatId} />;
}
