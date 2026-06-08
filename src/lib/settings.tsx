"use client";

import { createContext, useContext } from "react";

interface SettingsContextValue {
  /** Colorblind aids (difficulty symbols + labels) — always on. */
  colorblind: boolean;
}

const SettingsContext = createContext<SettingsContextValue>({
  colorblind: true,
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  return (
    <SettingsContext.Provider value={{ colorblind: true }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext);
}
