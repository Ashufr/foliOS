/**
 * Preset wallpapers: the manifest written by scripts/wallpapers.mjs, plus the pure rules for picking
 * which image to show. No React and no "use client", so the server layout (boot script) can use it too.
 */
import manifest from "./wallpapers.json";

export type ThemeMode = "light" | "dark";

/** Which image of a light/dark pair to show: follow the theme (macOS "Automatic"), or always one of them. */
export type WallpaperVariant = "auto" | "light" | "dark";

export type WallpaperImage = {
  width: number;
  height: number;
  /** Average colour: painted first, before anything loads. */
  color: string;
  /** A tiny WebP data URL, blurred by CSS while the full image loads. */
  blur: string;
  /** Whether the strip under the menu bar is light or dark, so its text stays readable. */
  tone: ThemeMode;
  /** 480 px preview for the Settings grid. */
  thumb: string;
  /** Width → path, relative to the manifest's baseUrl. */
  avif: Record<string, string>;
  webp: Record<string, string>;
};

export type Wallpaper = {
  id: string;
  name: string;
  category: string;
  light: WallpaperImage;
  /** Missing: a single image used in both modes. */
  dark?: WallpaperImage;
};

export const WALLPAPER_CATEGORIES: { id: string; title: string }[] = [
  { id: "landscapes", title: "Landscapes" },
  { id: "minimalist", title: "Minimalist" },
];

/** Generated JSON, so its inferred type is looser than ours; the script guarantees the shape. */
export const WALLPAPERS = manifest.wallpapers as unknown as Wallpaper[];
export const DEFAULT_WALLPAPER_ID = "sandstone";

const BASE_URL = manifest.baseUrl;
export const WALLPAPER_ORIGIN = new URL(BASE_URL).origin;

export const wallpaperUrl = (relative: string) => `${BASE_URL}/${relative}`;

export function getWallpaper(id: string): Wallpaper {
  return (
    WALLPAPERS.find((wallpaper) => wallpaper.id === id) ??
    WALLPAPERS.find((wallpaper) => wallpaper.id === DEFAULT_WALLPAPER_ID) ??
    WALLPAPERS[0]
  );
}

export const isPair = (wallpaper: Wallpaper) => Boolean(wallpaper.dark);

/**
 * The image on screen. "Automatic" follows the theme foliOS is showing (which itself may follow the
 * device); "light" / "dark" pin one image of a pair whatever the theme. A single image ignores both.
 */
export function shownImage(
  wallpaper: Wallpaper,
  variant: WallpaperVariant,
  mode: ThemeMode,
): WallpaperImage {
  if (!wallpaper.dark) return wallpaper.light;
  const pick = variant === "auto" ? mode : variant;
  return pick === "dark" ? wallpaper.dark : wallpaper.light;
}

/** `srcset` for one format, smallest first. */
export function srcSet(files: Record<string, string>): string {
  return Object.entries(files)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([width, file]) => `${wallpaperUrl(file)} ${width}w`)
    .join(", ");
}

/**
 * `sizes` for an image that covers the viewport. On screens taller (relatively) than the image, the
 * image is scaled to the height, so it needs more pixels than the viewport width.
 */
export function coverSizes(
  image: Pick<WallpaperImage, "width" | "height">,
): string {
  const ratio = Math.round((image.width / image.height) * 1000) / 1000;
  return `(max-aspect-ratio: ${image.width}/${image.height}) calc(100vh * ${ratio}), 100vw`;
}

/** The CSS background for the instant preview: blurred tiny image over the average colour. */
export const previewBackground = (
  image: Pick<WallpaperImage, "blur" | "color">,
) => `url("${image.blur}") center / cover no-repeat, ${image.color}`;
