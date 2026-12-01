"use client";

import { useEffect } from "react";

import { useLatest } from "../hooks/useLatest";

/**
 * A tiny event channel for "open Sherdil's chat", so the menu bar (Help → Ask Sherdil) and other
 * OS parts can summon him without importing or wrapping the chat widget.
 */
const OPEN_EVENT = "folios:sherdil-open";

export function requestSherdil(): void {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** Runs `onOpen` whenever something asks for Sherdil. */
export function useSherdilRequests(onOpen: () => void): void {
  const handler = useLatest(onOpen);
  useEffect(() => {
    const listener = () => handler.current();
    window.addEventListener(OPEN_EVENT, listener);
    return () => window.removeEventListener(OPEN_EVENT, listener);
  }, [handler]);
}
