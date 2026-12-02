/**
 * foliOS design tokens, modelled on macOS (Tahoe / Liquid Glass).
 *
 * Colours are CSS custom properties (defined in GlobalStyles for light and dark), so switching theme is a
 * single attribute change on <html> with no re-render and no flash. Everything else is plain values.
 * Components read tokens through Emotion's theme: `({ theme }) => theme.color.window`.
 */

const cssVar = (name: string) => `var(--os-${name})`;

export const theme = {
  color: {
    wallpaper: cssVar("wallpaper"),
    /** Window and app content backgrounds. */
    window: cssVar("window"),
    surface: cssVar("surface"),
    surfaceRaised: cssVar("surface-raised"),
    surfaceSunken: cssVar("surface-sunken"),
    /** Hairline around windows (macOS draws a 1px edge so windows separate from each other). */
    windowEdge: cssVar("window-edge"),
    border: cssVar("border"),
    borderStrong: cssVar("border-strong"),
    text: cssVar("text"),
    textMuted: cssVar("text-muted"),
    textInverse: cssVar("text-inverse"),
    /** Text drawn straight on the wallpaper (menu bar, desktop labels). */
    onWallpaper: cssVar("on-wallpaper"),
    onWallpaperShadow: cssVar("on-wallpaper-shadow"),
    /** Liquid Glass: dock, menus, tooltips. */
    glass: cssVar("glass"),
    glassStrong: cssVar("glass-strong"),
    glassEdge: cssVar("glass-edge"),
    glassHighlight: cssVar("glass-highlight"),
    /** macOS system blue: selection, focused menu items, desktop icon selection. */
    selection: cssVar("selection"),
    selectionSoft: cssVar("selection-soft"),
    /** foliOS brand pink (Sherdil). */
    accent: cssVar("accent"),
    accentHover: cssVar("accent-hover"),
    accentSoft: cssVar("accent-soft"),
    focus: cssVar("focus"),
    danger: cssVar("danger"),
    warning: cssVar("warning"),
    success: cssVar("success"),
  },
  /** The three window buttons. Active windows use colour; inactive ones turn grey. */
  trafficLight: {
    close: { fill: "#ff5f57", edge: "#e0443e" },
    minimize: { fill: "#febc2e", edge: "#dea123" },
    zoom: { fill: "#28c840", edge: "#1aab29" },
    inactive: cssVar("traffic-inactive"),
    glyph: "rgba(0, 0, 0, 0.55)",
  },
  font: {
    /**
     * SF Pro on Apple devices (via the system font keywords; its licence doesn't allow web hosting),
     * Inter everywhere else: the closest freely licensed match.
     */
    sans: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro', var(--font-inter), 'Segoe UI', system-ui, sans-serif",
    mono: "ui-monospace, 'SF Mono', var(--font-geist-mono), Menlo, Consolas, monospace",
    /** Display face for the desktop greeting: Bolle Roteid (self-hosted, src/app/fonts). */
    display:
      "var(--font-display), 'Trajan Pro', Georgia, 'Times New Roman', serif",
  },
  /** macOS type sizes: 13 pt body, 11 pt small. */
  fontSize: {
    xs: "11px",
    sm: "12px",
    md: "13px",
    lg: "15px",
    xl: "22px",
    xxl: "28px",
  },
  space: (step: number) => `${step * 4}px`,
  radius: {
    sm: "6px",
    md: "10px",
    lg: "14px",
    /** Tahoe windows have larger, softer corners than earlier macOS. */
    window: "16px",
    dock: "22px",
    menu: "12px",
    pill: "999px",
  },
  shadow: {
    sm: cssVar("shadow-sm"),
    window: cssVar("shadow-window"),
    windowFocused: cssVar("shadow-window-focused"),
    glass: cssVar("shadow-glass"),
  },
  /** Liquid Glass recipe: blur plus saturation boost, so the wallpaper glows through. */
  glassFilter: "blur(24px) saturate(180%)",
  /** Stacking layers, lowest to highest. Windows use windowBase + their focus order. */
  z: {
    desktop: 0,
    windowBase: 100,
    dock: 5000,
    menuBar: 5100,
    menu: 5200,
    assistant: 6000,
    overlay: 7000,
  },
  motion: {
    fast: "120ms",
    normal: "220ms",
    slow: "420ms",
    /** macOS-like ease-out: quick start, gentle settle. */
    ease: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    /** Slight overshoot for playful moments (dock bounce settle). */
    spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  },
  layout: {
    /** Apple HIG: the menu bar is 24 pt tall. */
    menuBarHeight: 24,
    titleBarHeight: 38,
    /** Toolbar height of unified windows (System Settings): the title and the traffic lights share it. */
    unifiedToolbarHeight: 52,
    dockIconSize: 48,
    dockMagnifiedSize: 76,
    /** Default Dock icon size at rest and fully magnified (visitors can change both in Settings). */
    /** Space the dock reserves at the bottom of the screen at its largest icon size (64 + padding + gap). */
    dockHeight: 88,
    compactBreakpoint: 768,
  },
} as const;

export type FoliosTheme = typeof theme;

export const media = {
  compact: `@media (max-width: ${theme.layout.compactBreakpoint - 1}px)`,
  reducedMotion: "@media (prefers-reduced-motion: reduce)",
  /** Real pointers (mouse, trackpad): hover effects and dock magnification. */
  finePointer: "@media (hover: hover) and (pointer: fine)",
} as const;
