"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * A ref that always holds the latest value. Lets long-lived handlers (pointer listeners, timers)
 * call the newest callback without being recreated on every render.
 */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}
