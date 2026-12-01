"use client";

import { useSyncExternalStore } from "react";

const TICK_MS = 15_000;

let now = 0;

function subscribe(onChange: () => void) {
  const tick = () => {
    now = Date.now();
    onChange();
  };
  tick();
  const id = window.setInterval(tick, TICK_MS);
  return () => window.clearInterval(id);
}

/**
 * Current time, refreshed every 15 seconds. Returns null on the server and during hydration,
 * so the clock never causes a hydration mismatch.
 */
export function useNow(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => now || null,
    () => null,
  );
}
