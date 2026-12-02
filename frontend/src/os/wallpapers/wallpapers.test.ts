import { describe, expect, it } from "vitest";

import { bootScript, bootSnapshot } from "./boot";
import {
  coverSizes,
  getWallpaper,
  shownImage,
  srcSet,
  WALLPAPERS,
  type Wallpaper,
  type WallpaperImage,
} from "./wallpapers";

const image = (name: string): WallpaperImage => ({
  width: 3840,
  height: 2160,
  color: "#000000",
  blur: "data:,",
  tone: "dark",
  thumb: `${name}-thumb.webp`,
  avif: { "1920": `${name}-1920.avif`, "1280": `${name}-1280.avif` },
  webp: { "1280": `${name}-1280.webp` },
});

const pair: Wallpaper = {
  id: "pair",
  name: "Pair",
  category: "landscapes",
  light: image("light"),
  dark: image("dark"),
};
const single: Wallpaper = {
  id: "single",
  name: "Single",
  category: "minimalist",
  light: image("only"),
};

describe("shownImage", () => {
  it.each([
    ["auto", "light", "light"],
    ["auto", "dark", "dark"],
    ["light", "light", "light"],
    ["light", "dark", "light"], // light image kept in dark mode
    ["dark", "light", "dark"], // dark image kept in light mode
    ["dark", "dark", "dark"],
  ] as const)(
    "a pair set to %s in %s mode shows the %s image",
    (variant, mode, expected) => {
      expect(shownImage(pair, variant, mode)).toBe(pair[expected]);
    },
  );

  it.each(["auto", "light", "dark"] as const)(
    "a single image is shown whatever the setting (%s)",
    (variant) => {
      expect(shownImage(single, variant, "dark")).toBe(single.light);
      expect(shownImage(single, variant, "light")).toBe(single.light);
    },
  );
});

describe("srcSet and sizes", () => {
  it("lists widths smallest first", () => {
    expect(srcSet(image("x").avif)).toMatch(
      /x-1280\.avif 1280w, .*x-1920\.avif 1920w$/,
    );
  });

  it("asks for more pixels on screens relatively taller than the image", () => {
    expect(coverSizes({ width: 3840, height: 2160 })).toBe(
      "(max-aspect-ratio: 3840/2160) calc(100vh * 1.778), 100vw",
    );
  });
});

describe("manifest", () => {
  it("has the default wallpaper and unique ids", () => {
    expect(getWallpaper("missing").id).toBe("sandstone");
    expect(new Set(WALLPAPERS.map((wallpaper) => wallpaper.id)).size).toBe(
      WALLPAPERS.length,
    );
  });

  it("puts every wallpaper in a known category", () => {
    for (const wallpaper of WALLPAPERS)
      expect(["landscapes", "minimalist"]).toContain(wallpaper.category);
  });
});

describe("boot script", () => {
  it("snapshots both images of a pair, one of a single", () => {
    expect(bootSnapshot(pair, "dark")).toMatchObject({
      v: "dark",
      l: { n: "dark" },
      d: { n: "dark" },
    });
    expect(bootSnapshot(single, "auto").d).toBeUndefined();
  });

  it("is valid JavaScript and stays small", () => {
    const script = bootScript();
    expect(() => new Function(script)).not.toThrow();
    expect(script.length).toBeLessThan(2500);
  });
});
