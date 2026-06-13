/**
 * store/index.ts
 * ───────────────
 * Global state management hub.
 *
 * This project uses React Context + useReducer for now.
 * Swap this out for Zustand / Redux Toolkit when state grows.
 *
 * Usage:
 *   import { useAppStore } from "@/store";
 */

export { useChatStore, ChatStoreProvider } from "./chat.store";
