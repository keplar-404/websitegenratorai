/**
 * services/chat.service.ts
 * ─────────────────────────
 * Handles all network requests related to the Chat feature.
 * Import this in features/chat — never call fetch() directly in components.
 */

import { api } from "./api";
import type { Message, Conversation } from "@/types/chat";

export const chatService = {
  /** Fetch all conversations for the current user */
  getConversations: () => api.get<Conversation[]>("/conversations"),

  /** Fetch all messages in a conversation */
  getMessages: (conversationId: string) =>
    api.get<Message[]>(`/conversations/${conversationId}/messages`),

  /** Send a new message */
  sendMessage: (conversationId: string, content: string) =>
    api.post<Message>(`/conversations/${conversationId}/messages`, { content }),
};
