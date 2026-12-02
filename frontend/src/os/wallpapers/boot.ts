/**
 * The boot script: inlined into the HTML and run before the first paint, before React. It applies the
 * saved theme, then starts downloading the visitor's wallpaper (in the size the <img> will pick) and
 * paints its blurred preview, so a returning visitor never sees the default wallpaper first.
 *
 * The page HTML is the same for everyone, so the visitor's choice comes from a small snapshot the
 * desktop saves in localStorage; first-time visitors get the default wallpaper's snapshot, embedded.
 */
import { THEME_STORAGE_KEY } from "../theme/constants";
import {
  coverSizes,
  getWallpaper,
  previewBackground,
  srcSet,
  DEFAULT_WALLPAPER_ID,
  type Wallpaper,
  type WallpaperImage,
  type WallpaperVariant,
} from "./wallpapers";

export const WALLPAPER_BOOT_KEY = "folios-wallpaper-boot";

/** Short keys keep the snapshot (and the embedded default) small. */
type BootImage = { s: string; z: string; p: string; n: "light" | "dark" };
export type WallpaperBootSnapshot = {
  v: WallpaperVariant;
  l: BootImage;
  d?: BootImage;
};

const bootImage = (image: WallpaperImage): BootImage => ({
  s: srcSet(image.avif),
  z: coverSizes(image),
  p: previewBackground(image),
  n: image.tone,
});

export function bootSnapshot(
  wallpaper: Wallpaper,
  variant: WallpaperVariant,
): WallpaperBootSnapshot {
  return {
    v: variant,
    l: bootImage(wallpaper.light),
    ...(wallpaper.dark && { d: bootImage(wallpaper.dark) }),
  };
}

/** Same rule as shownImage(), restated in plain ES5 for the boot script. */
export function bootScript(): string {
  const fallback = JSON.stringify(
    bootSnapshot(getWallpaper(DEFAULT_WALLPAPER_ID), "auto"),
  );
  return [
    `var r=document.documentElement;`,
    `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")r.dataset.theme=t}catch(e){}`,
    `try{var w=null;try{w=JSON.parse(localStorage.getItem(${JSON.stringify(WALLPAPER_BOOT_KEY)}))}catch(e){}`,
    `if(!w||!w.l)w=${fallback};`,
    `var k=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;`,
    `var p=w.v==="light"||w.v==="dark"?w.v:k?"dark":"light";`,
    `var i=p==="dark"&&w.d?w.d:w.l;`,
    `var l=document.createElement("link");l.rel="preload";l.as="image";l.type="image/avif";`,
    `l.setAttribute("imagesrcset",i.s);l.setAttribute("imagesizes",i.z);l.setAttribute("fetchpriority","high");document.head.appendChild(l);`,
    `r.style.setProperty("--os-wallpaper-preview",i.p);r.dataset.wallpaperTone=i.n}catch(e){}`,
  ].join("");
}
