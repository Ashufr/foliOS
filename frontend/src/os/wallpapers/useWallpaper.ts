"use client";

import { useCallback } from "react";

import { usePreference } from "@/os/settings/preferences";
import { useThemeMode } from "@/os/theme/themeMode";

import { getWallpaper, shownImage, type WallpaperVariant } from "./wallpapers";

/** The chosen wallpaper, its Automatic / Light / Dark setting, the image on screen, and setters. */
export function useWallpaper() {
  const [id, setId] = usePreference("wallpaper");
  const [variants, setVariants] = usePreference("wallpaperVariants");
  const { mode } = useThemeMode();
  const wallpaper = getWallpaper(id);
  const variant: WallpaperVariant = variants?.[wallpaper.id] ?? "auto";
  const image = shownImage(wallpaper, variant, mode ?? "light");

  const setVariant = useCallback(
    (next: WallpaperVariant) => {
      const rest = Object.fromEntries(
        Object.entries(variants).filter(([key]) => key !== wallpaper.id),
      );
      setVariants(next === "auto" ? rest : { ...rest, [wallpaper.id]: next });
    },
    [variants, wallpaper.id, setVariants],
  );

  return {
    wallpaper,
    variant,
    image,
    mode,
    setWallpaper: setId,
    setVariant,
  } as const;
}
