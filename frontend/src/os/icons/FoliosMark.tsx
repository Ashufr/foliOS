"use client";

import { useId } from "react";

/** The gem (the one under the desktop greeting) on a 16×16 grid. */
const GEM = "M8 0.8 10 6l5.2 2L10 10l-2 5.2L6 10 0.8 8 6 6Z";

/**
 * The foliOS mark: the greeting's gold gem on a royal-navy tile. The same artwork as the favicon
 * (src/app/icon.svg), so the app and the browser tab match. Fills its parent.
 */
export function FoliosMark() {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id={`${id}-tile`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a4aa6" />
          <stop offset="1" stopColor="#151b45" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe7a3" />
          <stop offset="1" stopColor="#d09a32" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill={`url(#${id}-tile)`} />
      <path
        transform="translate(10 10) scale(2.75)"
        d={GEM}
        fill={`url(#${id}-gold)`}
      />
    </svg>
  );
}
