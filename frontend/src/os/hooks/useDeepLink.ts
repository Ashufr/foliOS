"use client";

import { useEffect } from "react";

import { useOsActions } from "../state/hooks";

/**
 * Opens whatever the URL asks for on first load, e.g. harashish.in/?open=projects/bre, so a specific
 * project can be shared as a link. Read once from window.location (no Suspense needed for search params).
 */
export function useDeepLink() {
  const os = useOsActions();

  useEffect(() => {
    const target = new URLSearchParams(window.location.search).get("open");
    if (!target) return;
    const result = os.run({ type: "open", target });
    if (!result.ok) console.warn("[foliOS] ignoring deep link", target, result.reason);
  }, [os]);
}
