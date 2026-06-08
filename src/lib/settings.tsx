"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const CB_KEY = "bm-colorblind";

interface SettingsContextValue {
  colorblind: boolean;
  setColorblind: (on: boolean) => void;
  toggleColorblind: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [colorblind, setColorblindState] = useState(false);

  // Hydrate once on mount (client-only).
  useEffect(() => {
    try {
      setColorblindState(window.localStorage.getItem(CB_KEY) === "1");
    } catch {
      // ignore
    }
  }, []);

  // Reflect on <html> for any CSS hooks, and persist.
  useEffect(() => {
    document.documentElement.classList.toggle("cb", colorblind);
    try {
      window.localStorage.setItem(CB_KEY, colorblind ? "1" : "0");
    } catch {
      // ignore
    }
  }, [colorblind]);

  const setColorblind = useCallback((on: boolean) => setColorblindState(on), []);
  const toggleColorblind = useCallback(
    () => setColorblindState((v) => !v),
    []
  );

  return (
    <SettingsContext.Provider
      value={{ colorblind, setColorblind, toggleColorblind }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    // Safe fallback if used outside a provider (e.g. isolated tests).
    return {
      colorblind: false,
      setColorblind: () => {},
      toggleColorblind: () => {},
    };
  }
  return ctx;
}
