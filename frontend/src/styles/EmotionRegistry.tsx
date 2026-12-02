"use client";

import createCache, { type EmotionCache } from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { useServerInsertedHTML } from "next/navigation";
import { useState, type ReactNode } from "react";

type Registry = {
  cache: EmotionCache;
  /** Names of style rules inserted since the last flush, so each server chunk only sends new CSS. */
  flush: () => string[];
};

function createRegistry(): Registry {
  const cache = createCache({ key: "os" });
  cache.compat = true;

  const originalInsert = cache.insert;
  let inserted: string[] = [];
  cache.insert = (...args) => {
    const serialized = args[1];
    if (cache.inserted[serialized.name] === undefined) {
      inserted.push(serialized.name);
    }
    return originalInsert(...args);
  };

  return {
    cache,
    flush: () => {
      const names = inserted;
      inserted = [];
      return names;
    },
  };
}

/**
 * Collects the CSS Emotion generates during server rendering and streams it into the HTML,
 * so styled client components render styled on first paint (no flash of unstyled content).
 * This is the App Router pattern from the Next.js CSS-in-JS guide, applied to Emotion.
 */
export function EmotionRegistry({ children }: { children: ReactNode }) {
  const [{ cache, flush }] = useState(createRegistry);

  useServerInsertedHTML(() => {
    const names = flush();
    if (names.length === 0) return null;

    let styles = "";
    for (const name of names) {
      const rule = cache.inserted[name];
      if (typeof rule === "string") styles += rule;
    }

    return (
      <style
        key={cache.key}
        data-emotion={`${cache.key} ${names.join(" ")}`}
        dangerouslySetInnerHTML={{ __html: styles }}
      />
    );
  });

  return <CacheProvider value={cache}>{children}</CacheProvider>;
}
