"use client";

import { useCallback, useSyncExternalStore } from "react";

import { THEME_STORAGE_KEY } from "./constants";

export type ThemeMode = "light" | "dark";
/** What the visitor chose: a fixed mode, or "system" to follow the device (macOS "Auto"). */
export type ThemePreference = ThemeMode | "system";

const CHANGE_EVENT = "folios-theme-change";
const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function readPreference(): ThemePreference {
  const explicit = document.documentElement.dataset.theme;
  return explicit === "light" || explicit === "dark" ? explicit : "system";
}

/** The theme actually shown: an explicit choice on <html>, otherwise the system preference. */
function readMode(): ThemeMode {
  const preference = readPreference();
  if (preference !== "system") return preference;
  return darkQuery().matches ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const query = darkQuery();
  query.addEventListener("change", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    query.removeEventListener("change", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/**
 * Current theme (`mode`, what's on screen), the visitor's choice (`preference`), and a setter that
 * applies a choice instantly and remembers it for the next visit ("system" forgets it).
 */
export function useThemeMode() {
  const mode = useSyncExternalStore(subscribe, readMode, () => null);
  const preference = useSyncExternalStore(subscribe, readPreference, () => null);

  const setMode = useCallback((next: ThemePreference) => {
    const root = document.documentElement;
    try {
      if (next === "system") localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private mode or blocked storage: the change still applies for this visit.
    }
    if (next === "system") delete root.dataset.theme;
    else root.dataset.theme = next;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return { mode, preference, setMode } as const;
}
