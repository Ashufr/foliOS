"use client";

import { useCallback, useState } from "react";

/**
 * Tracks whether an <img> failed to load, so a component can show a fallback instead.
 *
 * `onError` alone isn't enough for server-rendered images: a missing file can fail *before* React
 * hydrates and attaches the handler. The ref callback catches that case by checking the image's state
 * (complete but zero width = broken) as soon as it mounts.
 */
export function useImageFallback() {
  const [failed, setFailed] = useState(false);

  const ref = useCallback((image: HTMLImageElement | null) => {
    if (image && image.complete && image.naturalWidth === 0) setFailed(true);
  }, []);

  const onError = useCallback(() => setFailed(true), []);

  return { failed, imageProps: { ref, onError } } as const;
}
