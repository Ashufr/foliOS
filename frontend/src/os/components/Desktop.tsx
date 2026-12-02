"use client";

import styled from "@emotion/styled";
import { useEffect, useState, useSyncExternalStore } from "react";

import { Greeting } from "./Greeting";
import { bootSnapshot, WALLPAPER_BOOT_KEY } from "@/os/wallpapers/boot";
import { useWallpaper } from "@/os/wallpapers/useWallpaper";
import {
  coverSizes,
  previewBackground,
  srcSet,
  shownImage,
  type WallpaperImage,
} from "@/os/wallpapers/wallpapers";

/** How long a new wallpaper takes to fade in over the old one. */
const CROSSFADE_MS = 600;

type Layer = { key: string; image: WallpaperImage; ready: boolean };
const keyOf = (image: WallpaperImage) => image.thumb;

const noop = () => () => {};
/** False during the server render and hydration, true afterwards. */
const useMounted = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

/**
 * The desktop: just the wallpaper, behind everything. Apps are launched from the Dock, the Apps
 * launcher, the menu bar or Sherdil, so the desktop stays clear like a tidy Mac.
 *
 * Painting order: the average colour and a blurred preview first (set by the boot script before React
 * runs), then the full image, which the boot script already started downloading. A new wallpaper (or
 * the other image of a pair when the theme changes) is decoded off screen, then crossfaded in.
 */
export function Desktop() {
  const { wallpaper, variant, image, mode } = useWallpaper();
  const mounted = useMounted();
  const [layers, setLayers] = useState<Layer[]>([]);

  // A different image to show: stack it on top; it fades in once decoded. (State derived during render.)
  const key = keyOf(image);
  if (mounted && layers.at(-1)?.key !== key) {
    setLayers([
      ...layers.filter((layer) => layer.ready && layer.key !== key),
      { key, image, ready: false },
    ]);
  }

  // When the top image has faded in, drop the ones under it.
  useEffect(() => {
    if (layers.length < 2 || !layers.at(-1)?.ready) return;
    const timer = setTimeout(
      () => setLayers((current) => current.slice(-1)),
      CROSSFADE_MS + 100,
    );
    return () => clearTimeout(timer);
  }, [layers]);

  // Keep the preview, the menu bar text colour and the boot snapshot in step with what's shown.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--os-wallpaper-preview", previewBackground(image));
    root.dataset.wallpaperTone = image.tone;
    try {
      localStorage.setItem(
        WALLPAPER_BOOT_KEY,
        JSON.stringify(bootSnapshot(wallpaper, variant)),
      );
    } catch {
      // Blocked storage: the next visit starts from the default wallpaper's preview.
    }
  }, [image, wallpaper, variant]);

  // Automatic pairs switch with the theme: fetch the other image in the background so the switch is instant.
  useEffect(() => {
    if (variant !== "auto" || !wallpaper.dark || !mode) return;
    const other = shownImage(
      wallpaper,
      "auto",
      mode === "dark" ? "light" : "dark",
    );
    const timer = setTimeout(() => {
      const warm = new Image();
      warm.sizes = coverSizes(other);
      warm.srcset = srcSet(other.avif);
    }, 3000);
    return () => clearTimeout(timer);
  }, [wallpaper, variant, mode]);

  const markReady = (readyKey: string) =>
    setLayers((current) =>
      current.map((layer) =>
        layer.key === readyKey ? { ...layer, ready: true } : layer,
      ),
    );

  return (
    <Surface aria-hidden>
      <Preview />
      {layers.map((layer) => (
        <Picture key={layer.key} data-ready={layer.ready}>
          <source
            type="image/avif"
            srcSet={srcSet(layer.image.avif)}
            sizes={coverSizes(layer.image)}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- already resized and hashed on R2; next/image would re-process it */}
          <img
            alt=""
            srcSet={srcSet(layer.image.webp)}
            sizes={coverSizes(layer.image)}
            fetchPriority="high"
            decoding="async"
            draggable={false}
            onLoad={(event) => {
              // Decode before fading in, so the crossfade never stutters on a half-decoded 4K image.
              event.currentTarget
                .decode()
                .catch(() => undefined)
                .then(() => markReady(layer.key));
            }}
            onError={() => markReady(layer.key)}
          />
        </Picture>
      ))}
      <Greeting />
    </Surface>
  );
}

const Surface = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.z.desktop};
  overflow: hidden;
  background: ${({ theme }) => theme.color.wallpaper};
`;

/* The tiny preview, blurred; oversized so the blur's soft edges stay off screen. */
const Preview = styled.div`
  position: absolute;
  inset: -48px;
  background: var(
    --os-wallpaper-preview,
    ${({ theme }) => theme.color.wallpaper}
  );
  filter: blur(28px);
`;

const Picture = styled.picture`
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity ${CROSSFADE_MS}ms ease;

  &[data-ready="true"] {
    opacity: 1;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    user-select: none;
  }
`;
