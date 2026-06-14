"use client";

/**
 * contexts/ai-context.tsx
 * ────────────────────────
 * Global AI mode state shared across all pages.
 *
 * DIP: AIProvider depends on `aiModeStorage` (an abstraction), not
 *   directly on `localStorage`. Swap the storage backend without
 *   touching the Provider or any consumer.
 */

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";

// ── Storage abstraction (DIP) ────────────────────────────────────────────────

const STORAGE_KEY = "sectionai:ai-enabled";

const aiModeStorage = {
  get: (): boolean => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  },
  set: (enabled: boolean): void => {
    try {
      localStorage.setItem(STORAGE_KEY, String(enabled));
    } catch {
      // Silently ignore (e.g. private browsing with storage blocked)
    }
  },
};

// ── Context ──────────────────────────────────────────────────────────────────

interface AIContextValue {
  isAIEnabled: boolean;
  setAIEnabled: (enabled: boolean) => void;
}

const AIContext = createContext<AIContextValue>({
  isAIEnabled: false,
  setAIEnabled: () => {},
});

export function AIProvider({ children }: { children: ReactNode }) {
  const [isAIEnabled, setIsAIEnabled] = useState(false);

  // Hydrate from storage after mount (avoids SSR mismatch)
  useEffect(() => {
    setIsAIEnabled(aiModeStorage.get());
  }, []);

  const setAIEnabled = useCallback((enabled: boolean) => {
    setIsAIEnabled(enabled);
    aiModeStorage.set(enabled);
  }, []);

  return (
    <AIContext.Provider value={{ isAIEnabled, setAIEnabled }}>
      {children}
    </AIContext.Provider>
  );
}

/** Use anywhere to read / write the global AI toggle state */
export function useAI() {
  return useContext(AIContext);
}
