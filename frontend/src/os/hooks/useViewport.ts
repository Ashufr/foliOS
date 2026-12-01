"use client";

import { useSyncExternalStore } from "react";

import { theme } from "@/styles/theme";

export type ViewportInfo = { width: number; height: number; compact: boolean };

/** Used during server rendering and hydration, before the real size is known. */
const SERVER_VIEWPORT: ViewportInfo = { width: 1280, height: 800, compact: false };

let cached: ViewportInfo = SERVER_VIEWPORT;

function read(): ViewportInfo {
  const width = window.innerWidth;
  const height = window.innerHeight;
  // Return the same object while nothing changed, as useSyncExternalStore requires.
  if (width !== cached.width || height !== cached.height) {
    cached = { width, height, compact: width < theme.layout.compactBreakpoint };
  }
  return cached;
}

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

/** Viewport size plus `compact` (phone layout), kept in sync with window resizes. */
export function useViewport(): ViewportInfo {
  return useSyncExternalStore(subscribe, read, () => SERVER_VIEWPORT);
}

/** Non-hook read for event handlers (e.g. computing a new window's position on open). */
export function readViewport(): ViewportInfo {
  return typeof window === "undefined" ? SERVER_VIEWPORT : read();
}
