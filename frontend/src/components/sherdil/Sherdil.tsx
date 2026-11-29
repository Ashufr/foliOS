"use client";

import { useEffect, useSyncExternalStore, type CSSProperties } from "react";
import "./sherdil.css";

export type SherdilState = "idle" | "thinking" | "answering";

/** Sprite sheet for each animated state. Must match the URLs in sherdil.css. */
const SHEETS: Record<SherdilState, string> = {
  idle: "/mascot/sherdil-rest.png",
  thinking: "/mascot/sherdil-think.png",
  answering: "/mascot/sherdil-answer.png",
};

// Tiny shared store of decoded sheets, so every Sherdil on the page loads each sheet once.
const decoded = new Set<string>();
const pending = new Set<string>();
const listeners = new Set<() => void>();

function load(src: string) {
  if (decoded.has(src) || pending.has(src)) return;
  pending.add(src);
  const img = new Image();
  img.src = src;
  img
    .decode()
    .then(() => {
      decoded.add(src);
      listeners.forEach((notify) => notify());
    })
    .catch(() => {
      // Leave it out of `decoded`: Sherdil keeps showing the still pose instead of a broken sheet.
    })
    .finally(() => pending.delete(src));
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

type Props = {
  state?: SherdilState;
  /** Rendered size in CSS pixels (frames are 192px, so up to 192 stays sharp). */
  size?: number;
  className?: string;
};

/**
 * Sherdil the mascot, a pure CSS sprite animation.
 * Shows the still pose until the current state's sheet has decoded, then plays only that sheet.
 */
export function Sherdil({ state = "idle", size = 128, className }: Props) {
  const sheet = SHEETS[state];
  const ready = useSyncExternalStore(
    subscribe,
    () => decoded.has(sheet),
    () => false, // server render and hydration: always the still pose
  );

  // Warm every sheet once, so switching to thinking/answering later is instant.
  useEffect(() => {
    load(sheet);
    Object.values(SHEETS).forEach(load);
  }, [sheet]);

  return (
    <div
      // A new key per state remounts the element, so each state's animation starts from its first frame.
      key={state}
      className={`sherdil ${className ?? ""}`}
      data-state={ready ? state : "still"}
      role="img"
      aria-label={state === "thinking" ? "Sherdil is thinking" : "Sherdil"}
      style={{ "--sherdil-size": `${size}px` } as CSSProperties}
    />
  );
}
