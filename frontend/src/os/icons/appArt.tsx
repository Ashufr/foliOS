"use client";

import { useId, type ReactNode } from "react";

import type { AppId } from "../types";

/**
 * foliOS app icons, drawn in code so they're crisp at every Dock size and look identical on every
 * platform (emoji don't). Each icon is a tile (a vertical gradient from the shared palette below, light
 * at the top, deeper at the bottom, like macOS icons) with a layered white-and-colour symbol on it.
 * Symbols are drawn on a 100×100 grid that covers the tile.
 */

/** The shared palette: jewel tones of similar brightness, so no icon shouts over its neighbours. */
export const PALETTE = {
  graphite: ["#4a4e5c", "#1d1f27"],
  coral: ["#ff9f8e", "#ee4d6b"],
  azure: ["#7fb0ff", "#3f5be0"],
  amber: ["#ffd06a", "#f27a2a"],
  jade: ["#63e3bf", "#0f9b86"],
  paper: ["#ffffff", "#e2e6ee"],
  violet: ["#c09cff", "#6a42df"],
  steel: ["#c3c8d1", "#5f6672"],
} as const;

const tile = ([top, bottom]: readonly [string, string]) =>
  `linear-gradient(180deg, ${top}, ${bottom})`;

/** The tile background of each app (used by AppIcon). */
export const APP_TILES: Partial<Record<AppId, string>> = {
  apps: tile(PALETTE.graphite),
  about: tile(PALETTE.coral),
  projects: tile(PALETTE.azure),
  experience: tile(PALETTE.amber),
  skills: tile(PALETTE.jade),
  resume: tile(PALETTE.paper),
  contact: tile(PALETTE.violet),
  settings: tile(PALETTE.steel),
};

type ArtProps = { id: string };

/** Apps: a Launchpad-style grid of every palette colour. */
function AppsArt() {
  const colours = [
    "#ff7f8c",
    "#ffb84d",
    "#9be15d",
    "#3fd0b4",
    "#5ab4ff",
    "#7480ff",
    "#ad86ff",
    "#ff74b8",
    "#f3f4f8",
  ];
  return (
    <>
      {colours.map((colour, index) => (
        <rect
          key={colour}
          x={21 + (index % 3) * 21}
          y={21 + Math.floor(index / 3) * 21}
          width="16"
          height="16"
          rx="5"
          fill={colour}
        />
      ))}
    </>
  );
}

/** About Ashu: a friendly face with a swoop of hair and rosy cheeks. */
function AboutArt({ id }: ArtProps) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff8ef" />
          <stop offset="1" stopColor="#ffe3cc" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="53" r="28" fill={`url(#${id}-skin)`} />
      <path
        d="M22 51C22 33 36 23 51 24c15 1 27 10 27 26-6-8-15-12-25-11-6-5-14-6-21-2-5 3-8 8-10 14Z"
        fill="#3b2a35"
      />
      <ellipse cx="40.5" cy="53" rx="3" ry="3.8" fill="#2b2240" />
      <ellipse cx="59.5" cy="53" rx="3" ry="3.8" fill="#2b2240" />
      <circle cx="34" cy="62" r="4.2" fill="#ff8fa3" opacity="0.55" />
      <circle cx="66" cy="62" r="4.2" fill="#ff8fa3" opacity="0.55" />
      <path
        d="M41 63q9 8 18 0"
        fill="none"
        stroke="#2b2240"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </>
  );
}

/** Projects: a folder with a sheet peeking out, and a little spark. */
function ProjectsArt({ id }: ArtProps) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-front`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dde5ff" />
        </linearGradient>
      </defs>
      <path
        d="M19 34a6 6 0 0 1 6-6h14l6 6h30a6 6 0 0 1 6 6v30H19Z"
        fill="#b8c8ff"
      />
      <rect
        x="27"
        y="33"
        width="44"
        height="26"
        rx="3"
        fill="#fff"
        transform="rotate(-5 49 46)"
      />
      <path
        d="M33 40h22M33 46h30"
        stroke="#9fb2f2"
        strokeWidth="3"
        strokeLinecap="round"
        transform="rotate(-5 49 46)"
      />
      <rect
        x="16"
        y="44"
        width="68"
        height="36"
        rx="7"
        fill={`url(#${id}-front)`}
      />
      <path
        d="M74 17l2.6 6.4L83 26l-6.4 2.6L74 35l-2.6-6.4L65 26l6.4-2.6Z"
        fill="#ffe08a"
      />
    </>
  );
}

/** Experience: a compass, needle pointing up and onward. */
function ExperienceArt() {
  return (
    <>
      <circle cx="50" cy="50" r="31" fill="#fffaf1" />
      <circle
        cx="50"
        cy="50"
        r="25"
        fill="none"
        stroke="#f6dcb3"
        strokeWidth="1.6"
      />
      <path
        d="M50 22v6M50 72v6M22 50h6M72 50h6"
        stroke="#e8b878"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <g transform="rotate(38 50 50)">
        <path d="M50 27l7.5 23h-15Z" fill="#ef4b55" />
        <path d="M50 73l7.5-23h-15Z" fill="#2f3a66" />
      </g>
      <circle
        cx="50"
        cy="50"
        r="4"
        fill="#fff"
        stroke="#2f3a66"
        strokeWidth="2"
      />
    </>
  );
}

/** Skills: a stack of layers (the tech stack), lit from the top. */
function SkillsArt() {
  const layer = (y: number) => `M50 ${y - 14}L79 ${y}L50 ${y + 14}L21 ${y}Z`;
  return (
    <>
      <path d={layer(66)} fill="#fff" opacity="0.4" />
      <path d={layer(53)} fill="#fff" opacity="0.68" />
      <path d={layer(40)} fill="#fff" />
      <path d="M50 30l13 10-13 10-13-10Z" fill="#b9f5e3" />
    </>
  );
}

/** Resume: a CV sheet with a photo, headings, and the foliOS pink bookmark. */
function ResumeArt() {
  return (
    <>
      <rect
        x="25"
        y="16"
        width="50"
        height="68"
        rx="6"
        fill="#fff"
        stroke="#d6dae3"
        strokeWidth="1.2"
      />
      <circle cx="37" cy="31" r="6.5" fill="#ffc2d2" />
      <rect x="47" y="26" width="20" height="4.5" rx="2.25" fill="#2f3550" />
      <rect x="47" y="33.5" width="13" height="3.2" rx="1.6" fill="#a7adbd" />
      {[46, 53, 60, 67].map((y, index) => (
        <rect
          key={y}
          x="32"
          y={y}
          width={index % 2 ? 26 : 36}
          height="3.2"
          rx="1.6"
          fill="#cdd2dd"
        />
      ))}
      <path d="M62 16h9v17l-4.5-4-4.5 4Z" fill="#ec4899" />
    </>
  );
}

/** Contact: an envelope sealed with a heart. */
function ContactArt({ id }: ArtProps) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ece4ff" />
        </linearGradient>
      </defs>
      <rect
        x="18"
        y="29"
        width="64"
        height="44"
        rx="7"
        fill={`url(#${id}-paper)`}
      />
      <path
        d="M21 33l29 22 29-22"
        fill="none"
        stroke="#cdbdff"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M50 64.5c-1 0-9.5-5.6-9.5-11.2 0-3 2.3-5.3 5.1-5.3 1.9 0 3.5 1 4.4 2.6.9-1.6 2.5-2.6 4.4-2.6 2.8 0 5.1 2.3 5.1 5.3 0 5.6-8.5 11.2-9.5 11.2Z"
        fill="#ff5c9a"
      />
    </>
  );
}

/** A gear outline with `teeth` teeth, centred on (50, 50). */
function gearPath(teeth: number, outer: number, inner: number) {
  const points: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let tooth = 0; tooth < teeth; tooth++) {
    const angle = tooth * step - Math.PI / 2;
    // Each tooth: up the flank, across the top, down the flank, along the root.
    for (const [offset, radius] of [
      [-0.3, inner],
      [-0.18, outer],
      [0.18, outer],
      [0.3, inner],
    ] as const) {
      const a = angle + offset * step;
      points.push(
        `${(50 + radius * Math.cos(a)).toFixed(2)} ${(50 + radius * Math.sin(a)).toFixed(2)}`,
      );
    }
  }
  return `M${points.join("L")}Z`;
}

const GEAR = gearPath(10, 32, 25);

/** Settings: a machined gear. */
function SettingsArt({ id }: ArtProps) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c7cbd3" />
        </linearGradient>
      </defs>
      <path d={GEAR} fill={`url(#${id}-metal)`} />
      <circle
        cx="50"
        cy="50"
        r="17"
        fill="none"
        stroke="#8d939f"
        strokeOpacity="0.35"
        strokeWidth="2"
      />
      <circle cx="50" cy="50" r="9" fill="#6c727e" />
    </>
  );
}

const ART: Partial<Record<AppId, (props: ArtProps) => ReactNode>> = {
  apps: AppsArt,
  about: AboutArt,
  projects: ProjectsArt,
  experience: ExperienceArt,
  skills: SkillsArt,
  resume: ResumeArt,
  contact: ContactArt,
  settings: SettingsArt,
};

export const hasAppArt = (app: AppId) => Boolean(ART[app]);

/** The app's symbol as an SVG covering its tile (nothing for apps without one: see hasAppArt). */
export function AppArt({ app }: { app: AppId }) {
  const id = useId().replace(/:/g, "");
  const Art = ART[app];
  if (!Art) return null;
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      {/* A soft shadow under the symbol lifts it off the tile. */}
      <defs>
        <filter id={`${id}-lift`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="1.6"
            stdDeviation="1.6"
            floodColor="#000"
            floodOpacity="0.22"
          />
        </filter>
      </defs>
      <g filter={`url(#${id}-lift)`}>
        <Art id={id} />
      </g>
    </svg>
  );
}
