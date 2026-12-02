"use client";

import { useCallback, useSyncExternalStore } from "react";

import {
  DEFAULT_WALLPAPER_ID,
  WALLPAPERS,
  type WallpaperVariant,
} from "@/os/wallpapers/wallpapers";
import { theme } from "@/styles/theme";

export type MinimizeEffect = "genie" | "scale";
export type TitleBarDoubleClick = "zoom" | "minimize" | "none";

/**
 * Visitor preferences that Settings controls (apart from the theme, which has its own boot script).
 * Named after the matching options in macOS System Settings > Desktop & Dock.
 */
export type Preferences = {
  /** Size: resting size of Dock icons, in px. */
  dockIconSize: number;
  /** Magnification on or off (the far-left "Off" stop of the slider). */
  dockMagnification: boolean;
  /**
   * Magnification: size of the icon right under the pointer, in px. Independent of the Dock size, as
   * in macOS: if it's not larger than the icons, magnifying simply has no visible effect.
   */
  dockMagnifiedSize: number;
  /** Minimize windows using: the Genie or Scale effect. */
  minimizeEffect: MinimizeEffect;
  /** Double-click a window's title bar to: zoom, minimize, or do nothing. */
  titleBarDoubleClick: TitleBarDoubleClick;
  /** Minimize windows into application icon (instead of their own slot after the separator). */
  minimizeIntoAppIcon: boolean;
  /** Animate opening applications (the Dock icon bounce). */
  animateOpening: boolean;
  /** Show indicators for open applications (the dot under running apps). */
  showIndicators: boolean;
  /** Wallpaper: the preset on the desktop. */
  wallpaper: string;
  /** Per wallpaper: Automatic, or always its light / dark image. Missing means Automatic. */
  wallpaperVariants: Record<string, WallpaperVariant>;
};

/** Slider ranges. The largest Dock still fits the space windows leave free for it. */
export const DOCK_ICON_SIZE = { min: 32, max: 64 } as const;
export const DOCK_MAGNIFIED_SIZE = { min: 32, max: 128 } as const;

export const DEFAULT_PREFERENCES: Preferences = {
  dockIconSize: theme.layout.dockIconSize,
  dockMagnification: true,
  dockMagnifiedSize: theme.layout.dockMagnifiedSize,
  minimizeEffect: "genie",
  titleBarDoubleClick: "zoom",
  minimizeIntoAppIcon: false,
  animateOpening: true,
  showIndicators: true,
  wallpaper: DEFAULT_WALLPAPER_ID,
  wallpaperVariants: {},
};

const STORAGE_KEY = "folios-preferences";
const CHANGE_EVENT = "folios-preferences-change";

const number = (min: number, max: number) => (value: unknown) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, Math.round(value)))
    : undefined;
const boolean = (value: unknown) =>
  typeof value === "boolean" ? value : undefined;
const oneOf =
  <T extends string>(...options: T[]) =>
  (value: unknown) =>
    options.includes(value as T) ? (value as T) : undefined;
/** Only wallpapers that still exist; a removed preset falls back to the default. */
const wallpaperId = (value: unknown) =>
  WALLPAPERS.some((wallpaper) => wallpaper.id === value)
    ? (value as string)
    : undefined;
const variant = oneOf<WallpaperVariant>("auto", "light", "dark");
const wallpaperVariants = (value: unknown) => {
  if (!value || typeof value !== "object") return undefined;
  const result: Record<string, WallpaperVariant> = {};
  for (const [id, choice] of Object.entries(value)) {
    const checked = variant(choice);
    if (wallpaperId(id) && checked && checked !== "auto") result[id] = checked;
  }
  return result;
};

/** One validator per preference: stored values come from the visitor's browser, so nothing is trusted. */
const VALIDATORS: {
  [K in keyof Preferences]: (value: unknown) => Preferences[K] | undefined;
} = {
  dockIconSize: number(DOCK_ICON_SIZE.min, DOCK_ICON_SIZE.max),
  dockMagnification: boolean,
  dockMagnifiedSize: number(DOCK_MAGNIFIED_SIZE.min, DOCK_MAGNIFIED_SIZE.max),
  minimizeEffect: oneOf("genie", "scale"),
  titleBarDoubleClick: oneOf("zoom", "minimize", "none"),
  minimizeIntoAppIcon: boolean,
  animateOpening: boolean,
  showIndicators: boolean,
  wallpaper: wallpaperId,
  wallpaperVariants,
};

function sanitize(stored: Record<string, unknown>): Preferences {
  const result = { ...DEFAULT_PREFERENCES };
  for (const key of Object.keys(VALIDATORS) as (keyof Preferences)[]) {
    const value = VALIDATORS[key](stored[key]);
    if (value !== undefined)
      (result as Record<keyof Preferences, unknown>)[key] = value;
  }
  return result;
}

let cache: Preferences | null = null;

/** Current preferences; read once from localStorage, then served from memory. Safe to call outside React. */
export function getPreferences(): Preferences {
  if (cache) return cache;
  try {
    cache = sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}"));
  } catch {
    cache = DEFAULT_PREFERENCES; // blocked storage or a corrupted value: fall back to the defaults
  }
  return cache;
}

function setPreference<K extends keyof Preferences>(
  key: K,
  value: Preferences[K],
) {
  cache = sanitize({ ...getPreferences(), [key]: value });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Not persisted (private mode), but still applies for this visit.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

/** One preference plus its setter; re-renders when it changes anywhere. Defaults during server render. */
export function usePreference<K extends keyof Preferences>(key: K) {
  const value = useSyncExternalStore(
    subscribe,
    () => getPreferences()[key],
    () => DEFAULT_PREFERENCES[key],
  );
  const set = useCallback(
    (next: Preferences[K]) => setPreference(key, next),
    [key],
  );
  return [value, set] as const;
}
