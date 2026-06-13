"use client";

/**
 * store/chat.store.ts
 * ────────────────────
 * Global state for the Chat feature — active conversation,
 * message list, loading/error states.
 *
 * Replace the internals with Zustand if the app grows:
 *   bun add zustand
 */

import { createContext, useContext, useReducer, useCallback } from "react";
import type { Conversation, Message } from "@/types";

// ─── State Shape ─────────────────────────────────────────────────────────────

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ChatState = {
  conversations: [],
  activeConversationId: null,
  isLoading: false,
  error: null,
};

// ─── Actions ─────────────────────────────────────────────────────────────────

type ChatAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_CONVERSATIONS"; payload: Conversation[] }
  | { type: "SET_ACTIVE"; payload: string }
  | { type: "APPEND_MESSAGE"; payload: { conversationId: string; message: Message } };

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "SET_CONVERSATIONS":
      return { ...state, conversations: action.payload };
    case "SET_ACTIVE":
      return { ...state, activeConversationId: action.payload };
    case "APPEND_MESSAGE":
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c.id === action.payload.conversationId
            ? { ...c, messages: [...c.messages, action.payload.message] }
            : c
        ),
      };
    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

const ChatContext = createContext<{
  state: ChatState;
  setActive: (id: string) => void;
  appendMessage: (conversationId: string, message: Message) => void;
} | null>(null);

export function ChatStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  const setActive = useCallback(
    (id: string) => dispatch({ type: "SET_ACTIVE", payload: id }),
    []
  );

  const appendMessage = useCallback(
    (conversationId: string, message: Message) =>
      dispatch({ type: "APPEND_MESSAGE", payload: { conversationId, message } }),
    []
  );

  return (
    <ChatContext.Provider value={{ state, setActive, appendMessage }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatStore() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChatStore must be used within <ChatStoreProvider>");
  return ctx;
}
