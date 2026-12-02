/**
 * The Settings sidebar, in macOS System Settings order. Each pane is an item of the Settings app, so
 * it can be deep-linked (?open=settings/dock) and opened by Sherdil ("open dock settings").
 * Plain data: the registry imports it without pulling in any UI code.
 */
export const SETTINGS_PANES = [
  {
    id: "general",
    title: "General",
    /** Sidebar icon tile colour (the white symbol is drawn by the app). */
    tint: "#8e8e93",
    aliases: [
      "general",
      "about foliOS",
      "about this site",
      "how was this built",
      "built with",
      "version",
      // The credit for the idea (also in content/facts.md, so Sherdil can answer questions about it).
      "credits",
      "inspiration",
      "inspired by",
      "site inspiration",
      "rishit",
      "rishit shivesh",
      "rishit portfolio",
    ],
  },
  {
    id: "appearance",
    title: "Appearance",
    tint: "#1c1c1e",
    aliases: [
      "appearance",
      "theme",
      "dark mode",
      "light mode",
      "colour scheme",
      "color scheme",
    ],
  },
  {
    id: "dock",
    title: "Desktop & Dock",
    tint: "#1c1c1e",
    aliases: [
      "dock",
      "desktop and dock",
      "dock size",
      "magnification",
      "dock settings",
      "minimize effect",
      "genie",
    ],
  },
  {
    id: "wallpaper",
    title: "Wallpaper",
    tint: "#2ea7e8",
    aliases: [
      "wallpaper",
      "background",
      "desktop picture",
      "change wallpaper",
      "landscapes",
      "minimalist",
    ],
  },
] as const;

export type SettingsPaneId = (typeof SETTINGS_PANES)[number]["id"];
