import { create } from 'zustand';
import type { AttachedFile } from '@/features/chat/types';

interface ChatStore {
  initData: Record<string, { query: string; attachments: AttachedFile[] }>;
  setInitData: (chatId: string, query: string, attachments: AttachedFile[]) => void;
  clearInitData: (chatId: string) => void;
}

export const useChatStore = create<ChatStore>()((set) => ({
  initData: {},
  setInitData: (chatId, query, attachments) =>
    set((state) => ({
      initData: {
        ...state.initData,
        [chatId]: { query, attachments },
      },
    })),
  clearInitData: (chatId) =>
    set((state) => {
      const newInitData = { ...state.initData };
      delete newInitData[chatId];
      return { initData: newInitData };
    }),
}));
