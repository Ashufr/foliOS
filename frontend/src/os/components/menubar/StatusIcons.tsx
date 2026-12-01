"use client";

/**
 * Menu bar status icons, drawn as simple monochrome SVGs in `currentColor` so they follow the menu bar
 * text colour in both themes (macOS "template" icons work the same way). Replace with your own art
 * by dropping SVGs into public/os/menubar/ and swapping these components for <img> tags.
 */

const common = {
  width: 16,
  height: 16,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  "aria-hidden": true,
};

export const WifiIcon = () => (
  <svg {...common}>
    <path d="M1.8 6.2a9 9 0 0 1 12.4 0" />
    <path d="M4 8.6a5.8 5.8 0 0 1 8 0" />
    <path d="M6.2 11a2.6 2.6 0 0 1 3.6 0" />
    <circle cx="8" cy="13" r="0.6" fill="currentColor" />
  </svg>
);

export const BatteryIcon = () => (
  <svg {...common} width={24} viewBox="0 0 24 16">
    <rect x="1.5" y="4" width="18" height="8.5" rx="2.4" />
    <rect x="3.2" y="5.7" width="12.6" height="5.1" rx="1.2" fill="currentColor" stroke="none" />
    <path d="M21.5 7v2.6" />
  </svg>
);

export const SearchIcon = () => (
  <svg {...common}>
    <circle cx="7" cy="7" r="4.4" />
    <path d="M10.3 10.3l3.6 3.6" />
  </svg>
);

/** Two pill-shaped toggles: the usual "control centre" glyph. */
export const ControlsIcon = () => (
  <svg {...common}>
    <rect x="1.6" y="2.6" width="12.8" height="4.6" rx="2.3" />
    <circle cx="11.6" cy="4.9" r="1.2" fill="currentColor" stroke="none" />
    <rect x="1.6" y="8.8" width="12.8" height="4.6" rx="2.3" />
    <circle cx="4.4" cy="11.1" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);
