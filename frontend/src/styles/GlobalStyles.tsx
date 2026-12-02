"use client";

import { css, Global } from "@emotion/react";

import { theme } from "./theme";

/**
 * Colour tokens for both themes. `data-theme` on <html> picks one explicitly; without it the system
 * preference decides. The inline script in app/layout.tsx sets the attribute before first paint.
 */
/**
 * Wallpaper fallback: a plain colour, only seen if the boot script couldn't run. Normally the boot script
 * paints the chosen wallpaper's blurred preview, and the Desktop fades the real image in over it.
 */
const light = css`
  --os-wallpaper: #919293;
  --os-window: #ffffff;
  --os-surface: #ffffff;
  --os-surface-raised: #f5f5f7;
  --os-surface-sunken: #ececf0;
  --os-window-edge: rgba(0, 0, 0, 0.14);
  --os-border: rgba(0, 0, 0, 0.1);
  --os-border-strong: rgba(0, 0, 0, 0.18);
  --os-text: #1d1d1f;
  --os-text-muted: #6e6e73;
  --os-text-inverse: #ffffff;
  --os-on-wallpaper: #1d1d1f;
  --os-on-wallpaper-shadow: 0 0 6px rgba(255, 255, 255, 0.55);
  --os-glass: rgba(255, 255, 255, 0.32);
  --os-glass-strong: rgba(246, 246, 248, 0.78);
  --os-glass-edge: rgba(255, 255, 255, 0.55);
  --os-glass-highlight:
    inset 0 1px 0 rgba(255, 255, 255, 0.75),
    inset 0 -1px 0 rgba(255, 255, 255, 0.18);
  --os-selection: #007aff;
  --os-selection-soft: rgba(0, 122, 255, 0.16);
  --os-accent: #ec4899;
  --os-accent-hover: #db2777;
  --os-accent-soft: rgba(236, 72, 153, 0.12);
  --os-focus: #007aff;
  --os-danger: #ff3b30;
  --os-warning: #ff9f0a;
  --os-success: #34c759;
  --os-traffic-inactive: #dcdcde;
  /* Desktop greeting: royal ink with a white halo, so it reads on any wallpaper. */
  --os-greeting-fill: linear-gradient(
    180deg,
    #2c3d86 0%,
    #1a2252 55%,
    #3a2d6c 100%
  );
  --os-greeting-ornament: #2a3678;
  --os-greeting-halo: drop-shadow(0 0 1px rgba(255, 255, 255, 0.95))
    drop-shadow(0 0 12px rgba(255, 255, 255, 0.7))
    drop-shadow(0 6px 28px rgba(255, 255, 255, 0.55));
  --os-greeting-scrim: rgba(255, 255, 255, 0.4);
  --os-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.1);
  --os-shadow-window:
    0 8px 24px rgba(0, 0, 0, 0.14), 0 0 0 0.5px rgba(0, 0, 0, 0.08);
  --os-shadow-window-focused:
    0 22px 70px 4px rgba(0, 0, 0, 0.28), 0 0 0 0.5px rgba(0, 0, 0, 0.1);
  --os-shadow-glass: 0 10px 40px rgba(0, 0, 0, 0.18);
  color-scheme: light;
`;

const dark = css`
  --os-wallpaper: #2b2c2d;
  --os-window: #1e1e1f;
  --os-surface: #1e1e1f;
  --os-surface-raised: #2a2a2c;
  --os-surface-sunken: #161617;
  --os-window-edge: rgba(255, 255, 255, 0.12);
  --os-border: rgba(255, 255, 255, 0.09);
  --os-border-strong: rgba(255, 255, 255, 0.18);
  --os-text: #f5f5f7;
  --os-text-muted: #98989d;
  --os-text-inverse: #1d1d1f;
  --os-on-wallpaper: #ffffff;
  --os-on-wallpaper-shadow: 0 1px 3px rgba(0, 0, 0, 0.55);
  --os-glass: rgba(40, 40, 44, 0.34);
  --os-glass-strong: rgba(38, 38, 42, 0.8);
  --os-glass-edge: rgba(255, 255, 255, 0.2);
  --os-glass-highlight:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    inset 0 -1px 0 rgba(255, 255, 255, 0.06);
  --os-selection: #0a84ff;
  --os-selection-soft: rgba(10, 132, 255, 0.24);
  --os-accent: #f472b6;
  --os-accent-hover: #f9a8d4;
  --os-accent-soft: rgba(244, 114, 182, 0.16);
  --os-focus: #0a84ff;
  --os-danger: #ff453a;
  --os-warning: #ff9f0a;
  --os-success: #30d158;
  --os-traffic-inactive: #4a4a4d;
  /* Desktop greeting: burnished gold with a dark halo. */
  --os-greeting-fill: linear-gradient(
    180deg,
    #fff4d2 0%,
    #ecd08a 38%,
    #c3963c 68%,
    #f2db97 100%
  );
  --os-greeting-ornament: #d8b15c;
  --os-greeting-halo: drop-shadow(0 0 1px rgba(0, 0, 0, 0.9))
    drop-shadow(0 2px 10px rgba(0, 0, 0, 0.6))
    drop-shadow(0 8px 32px rgba(0, 0, 0, 0.5));
  --os-greeting-scrim: rgba(0, 0, 0, 0.36);
  --os-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4);
  --os-shadow-window:
    0 8px 24px rgba(0, 0, 0, 0.4), 0 0 0 0.5px rgba(0, 0, 0, 0.6);
  --os-shadow-window-focused:
    0 22px 70px 4px rgba(0, 0, 0, 0.56), 0 0 0 0.5px rgba(0, 0, 0, 0.7);
  --os-shadow-glass: 0 10px 40px rgba(0, 0, 0, 0.45);
  color-scheme: dark;
`;

const globalStyles = css`
  :root {
    ${light}
  }
  :root[data-theme="dark"] {
    ${dark}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      ${dark}
    }
  }

  /*
   * Text drawn straight on the wallpaper follows the wallpaper, not the theme, as on macOS: a light
   * wallpaper shown in dark mode still gets dark menu bar text. (Doubled :root to beat the theme rules.)
   */
  :root:root[data-wallpaper-tone="light"] {
    --os-on-wallpaper: #1d1d1f;
    --os-on-wallpaper-shadow: 0 0 6px rgba(255, 255, 255, 0.55);
  }
  :root:root[data-wallpaper-tone="dark"] {
    --os-on-wallpaper: #ffffff;
    --os-on-wallpaper-shadow: 0 1px 3px rgba(0, 0, 0, 0.55);
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html,
  body {
    height: 100%;
    margin: 0;
  }

  body {
    overflow: hidden; /* the desktop is the viewport; windows scroll their own content */
    background: var(--os-surface-sunken);
    color: var(--os-text);
    font-family: ${theme.font.sans};
    font-size: ${theme.fontSize.md};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  /* macOS focus ring: system blue, softly offset. */
  :focus-visible {
    outline: 3px solid var(--os-selection-soft);
    outline-offset: 1px;
    box-shadow: 0 0 0 1px var(--os-selection);
  }

  /* People who asked for less transparency get solid surfaces instead of Liquid Glass. */
  @media (prefers-reduced-transparency: reduce) {
    :root {
      --os-glass: var(--os-glass-strong);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

export function GlobalStyles() {
  return <Global styles={globalStyles} />;
}
