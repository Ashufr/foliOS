"use client";

import styled from "@emotion/styled";

import { media } from "@/styles/theme";
import { useState, type ReactNode } from "react";

import {
  DOCK_ICON_SIZE,
  DOCK_MAGNIFIED_SIZE,
  usePreference,
  type MinimizeEffect,
  type TitleBarDoubleClick,
} from "@/os/settings/preferences";
import { useViewport } from "@/os/hooks/useViewport";
import { FoliosMark } from "@/os/icons/FoliosMark";
import { useThemeMode, type ThemePreference } from "@/os/theme/themeMode";
import type { AppProps } from "@/os/types";
import { useWallpaper } from "@/os/wallpapers/useWallpaper";
import {
  WALLPAPER_CATEGORIES,
  WALLPAPERS,
  wallpaperUrl,
  type Wallpaper,
  type WallpaperVariant,
} from "@/os/wallpapers/wallpapers";

import { Footnote, PopUp, Row, Section, Slider, Switch } from "./form";
import { SETTINGS_PANES, type SettingsPaneId } from "./panes";

/**
 * macOS System Settings: a floating sidebar (with search) holding the traffic lights, and the selected
 * pane on the right under a toolbar title. The pane is the window's item, so the menu bar, deep links
 * and Sherdil can open one directly. Wording follows macOS wherever there's a macOS equivalent.
 *
 * On phones there's no room for both columns, so it works like iPhone Settings: the list of panes
 * first, then the chosen pane full-width with a back button. A deep link opens straight to its pane.
 */
export default function SettingsApp({ itemId, onSelectItem }: AppProps) {
  const pane =
    SETTINGS_PANES.find((candidate) => candidate.id === itemId) ??
    SETTINGS_PANES[0];
  const [query, setQuery] = useState("");
  const { compact } = useViewport();
  const [showList, setShowList] = useState(!itemId);
  const view = !compact ? "both" : showList ? "list" : "pane";
  const choose = (id: SettingsPaneId) => {
    setShowList(false);
    onSelectItem(id);
  };
  const search = query.trim().toLowerCase();
  const visible = search
    ? SETTINGS_PANES.filter((entry) =>
        [entry.title, ...entry.aliases].some((text) =>
          text.toLowerCase().includes(search),
        ),
      )
    : SETTINGS_PANES;

  return (
    <Layout data-view={view}>
      <Sidebar aria-label="Settings">
        <SearchField>
          <SearchIcon />
          <input
            type="search"
            placeholder="Search"
            aria-label="Search settings"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </SearchField>
        <PaneList>
          {visible.map((entry) => (
            <li key={entry.id}>
              <SidebarButton
                type="button"
                aria-current={entry.id === pane.id ? "page" : undefined}
                onClick={() => choose(entry.id)}
              >
                <PaneIcon style={{ background: entry.tint }} aria-hidden>
                  {PANE_SYMBOLS[entry.id]}
                </PaneIcon>
                {entry.title}
              </SidebarButton>
            </li>
          ))}
        </PaneList>
      </Sidebar>

      <Main>
        <Toolbar>
          {view === "pane" ? (
            <BackButton type="button" onClick={() => setShowList(true)}>
              ‹ Settings
            </BackButton>
          ) : (
            <NavChevrons aria-hidden>
              <span>‹</span>
              <span>›</span>
            </NavChevrons>
          )}
          <ToolbarTitle>{pane.title}</ToolbarTitle>
        </Toolbar>
        <Content>
          <PaneBody pane={pane.id} />
        </Content>
      </Main>
    </Layout>
  );
}

function PaneBody({ pane }: { pane: SettingsPaneId }) {
  switch (pane) {
    case "general":
      return <GeneralPane />;
    case "appearance":
      return <AppearancePane />;
    case "dock":
      return <DockPane />;
    case "wallpaper":
      return <WallpaperPane />;
  }
}

/* ---------- General (About) ---------- */

/* Declared before ABOUT, which renders it at module load. */const InlineLink = styled.a`
  color: ${({ theme }) => theme.color.selection};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

/** The site whose desktop-OS portfolio idea inspired foliOS. */
const INSPIRATION = { name: "Rishit Shivesh", href: "https://rishit.co.in" };

const ABOUT: [string, ReactNode][] = [
  ["Name", "foliOS"],
  ["Made by", "Harashish Chaine"],
  [
    "Inspired by (copied from)",
    <InlineLink key="inspiration" href={INSPIRATION.href} target="_blank" rel="noopener noreferrer">
      {INSPIRATION.name}
    </InlineLink>,
  ],
  ["Interface", "Next.js, React, Emotion"],
  ["Server", "Spring Boot, Spring AI"],
  ["Assistant", "Sherdil, powered by Gemma"],
  ["Hosting", "Vercel, Oracle Cloud, Cloudflare"],
];

function GeneralPane() {
  return (
    <>
      <Hero>
        <HeroIcon aria-hidden>
          <FoliosMark />
        </HeroIcon>
        <strong>foliOS</strong>
        <span>Version 1.0</span>
      </Hero>
      <Section title="About">
        {ABOUT.map(([label, value]) => (
          <Row key={label} label={label}>
            <Value>{value}</Value>
          </Row>
        ))}
      </Section>
      <Footnote>
        foliOS is a portfolio, not an operating system. Its look is inspired by
        macOS; it is not affiliated with Apple.
      </Footnote>
    </>
  );
}

/* ---------- Appearance ---------- */

/** macOS order: Light, Dark, Auto. */
const APPEARANCES: { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Auto" },
];

function AppearancePane() {
  const { preference, setMode } = useThemeMode();
  return (
    <Section>
      <Row label="Appearance">
        <Tiles role="radiogroup" aria-label="Appearance">
          {APPEARANCES.map(({ value, label }) => (
            <Tile
              key={value}
              type="button"
              role="radio"
              aria-checked={preference === value}
              onClick={() => setMode(value)}
            >
              <TilePreview data-look={value} aria-hidden>
                <span />
              </TilePreview>
              {label}
            </Tile>
          ))}
        </Tiles>
      </Row>
    </Section>
  );
}

/* ---------- Desktop & Dock ---------- */

const MINIMIZE_EFFECTS: { value: MinimizeEffect; label: string }[] = [
  { value: "genie", label: "Genie Effect" },
  { value: "scale", label: "Scale Effect" },
];

const TITLE_BAR_ACTIONS: { value: TitleBarDoubleClick; label: string }[] = [
  { value: "zoom", label: "Zoom" },
  { value: "minimize", label: "Minimize" },
  { value: "none", label: "Do Nothing" },
];

/**
 * The Magnification slider has an "Off" stop at the far left; the rest of the track sets the
 * magnified icon size. It doesn't depend on the Dock's size, so resizing the Dock never moves it.
 */
const MAGNIFICATION_STEPS = 100;
const magnifiedSizeAt = (position: number) =>
  Math.round(
    DOCK_MAGNIFIED_SIZE.min +
      ((DOCK_MAGNIFIED_SIZE.max - DOCK_MAGNIFIED_SIZE.min) * position) /
        MAGNIFICATION_STEPS,
  );
const positionOfSize = (size: number) =>
  Math.max(
    1,
    Math.round(
      ((size - DOCK_MAGNIFIED_SIZE.min) /
        (DOCK_MAGNIFIED_SIZE.max - DOCK_MAGNIFIED_SIZE.min)) *
        MAGNIFICATION_STEPS,
    ),
  );

function DockPane() {
  const [iconSize, setIconSize] = usePreference("dockIconSize");
  const [magnification, setMagnification] = usePreference("dockMagnification");
  const [magnifiedSize, setMagnifiedSize] = usePreference("dockMagnifiedSize");
  const [minimizeEffect, setMinimizeEffect] = usePreference("minimizeEffect");
  const [titleBarAction, setTitleBarAction] = usePreference(
    "titleBarDoubleClick",
  );
  const [intoAppIcon, setIntoAppIcon] = usePreference("minimizeIntoAppIcon");
  const [animateOpening, setAnimateOpening] = usePreference("animateOpening");
  const [showIndicators, setShowIndicators] = usePreference("showIndicators");

  return (
    <Section title="Dock">
      <Row label="Size">
        <Slider
          label="Size"
          min={DOCK_ICON_SIZE.min}
          max={DOCK_ICON_SIZE.max}
          value={iconSize}
          valueText={`${iconSize} pixels`}
          marks={[
            { label: "Small", at: 0 },
            { label: "Large", at: 1 },
          ]}
          onChange={setIconSize}
        />
      </Row>
      <Row label="Magnification">
        <Slider
          label="Magnification"
          min={0}
          max={MAGNIFICATION_STEPS}
          value={magnification ? positionOfSize(magnifiedSize) : 0}
          valueText={magnification ? `${magnifiedSize} pixels` : "Off"}
          marks={[
            { label: "Off", at: 0 },
            { label: "Small", at: 0.2 },
            { label: "Large", at: 1 },
          ]}
          onChange={(position) => {
            setMagnification(position > 0);
            if (position > 0) setMagnifiedSize(magnifiedSizeAt(position));
          }}
        />
      </Row>
      <Row label="Minimize windows using">
        <PopUp
          label="Minimize windows using"
          value={minimizeEffect}
          options={MINIMIZE_EFFECTS}
          onChange={setMinimizeEffect}
        />
      </Row>
      <Row label="Double-click a window’s title bar to">
        <PopUp
          label="Double-click a window’s title bar to"
          value={titleBarAction}
          options={TITLE_BAR_ACTIONS}
          onChange={setTitleBarAction}
        />
      </Row>
      <Row label="Minimize windows into application icon">
        <Switch
          label="Minimize windows into application icon"
          checked={intoAppIcon}
          onChange={setIntoAppIcon}
        />
      </Row>
      <Row label="Animate opening applications">
        <Switch
          label="Animate opening applications"
          checked={animateOpening}
          onChange={setAnimateOpening}
        />
      </Row>
      <Row label="Show indicators for open applications">
        <Switch
          label="Show indicators for open applications"
          checked={showIndicators}
          onChange={setShowIndicators}
        />
      </Row>
    </Section>
  );
}

/* ---------- Wallpaper ---------- */

const WALLPAPER_VARIANTS: { value: WallpaperVariant; label: string }[] = [
  { value: "auto", label: "Automatic" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

/**
 * The current wallpaper on top (with its Automatic / Light / Dark choice when it's a pair), then each
 * category as a grid of thumbnails, as in macOS System Settings > Wallpaper.
 */
function WallpaperPane() {
  const { wallpaper, variant, image, setWallpaper, setVariant } =
    useWallpaper();
  const pair = Boolean(wallpaper.dark);
  return (
    <>
      <Section
        footer={
          pair
            ? "Automatic shows the light image in Light mode and the dark one in Dark mode."
            : "This wallpaper looks the same in light and dark mode."
        }
      >
        <CurrentWallpaper>
          <CurrentPreview src={wallpaperUrl(image.thumb)} alt="" />
          <div>
            <strong>{wallpaper.name}</strong>
            <span>{pair ? "Light and dark" : "Single image"}</span>
          </div>
        </CurrentWallpaper>
        <Row label="Appearance" disabled={!pair}>
          <PopUp
            label="Wallpaper appearance"
            value={pair ? variant : "auto"}
            options={WALLPAPER_VARIANTS}
            onChange={setVariant}
          />
        </Row>
      </Section>

      {WALLPAPER_CATEGORIES.map((category) => {
        const items = WALLPAPERS.filter(
          (entry) => entry.category === category.id,
        );
        if (!items.length) return null;
        return (
          <Category key={category.id} aria-label={category.title}>
            <h4>{category.title}</h4>
            <ThumbGrid>
              {items.map((entry) => (
                <WallpaperThumb
                  key={entry.id}
                  wallpaper={entry}
                  selected={entry.id === wallpaper.id}
                  onSelect={() => setWallpaper(entry.id)}
                />
              ))}
            </ThumbGrid>
          </Category>
        );
      })}
    </>
  );
}

/** A pair shows its light image on the left half and its dark one on the right, as macOS does. */
function WallpaperThumb({
  wallpaper,
  selected,
  onSelect,
}: {
  wallpaper: Wallpaper;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <Thumb
      type="button"
      aria-pressed={selected}
      aria-label={wallpaper.name}
      title={wallpaper.name}
      onClick={onSelect}
    >
      {/* eslint-disable @next/next/no-img-element -- 480 px thumbnails already made by the wallpaper script */}
      <img
        src={wallpaperUrl(wallpaper.light.thumb)}
        alt=""
        loading="lazy"
        draggable={false}
      />
      {wallpaper.dark && (
        <img
          data-half
          src={wallpaperUrl(wallpaper.dark.thumb)}
          alt=""
          loading="lazy"
          draggable={false}
        />
      )}
      {/* eslint-enable @next/next/no-img-element */}
    </Thumb>
  );
}

/* ---------- Sidebar symbols (white, on the coloured tiles) ---------- */

const symbol = (children: ReactNode) => (
  <svg
    viewBox="0 0 16 16"
    width="13"
    height="13"
    fill="none"
    stroke="#fff"
    strokeWidth="1.4"
    strokeLinecap="round"
  >
    {children}
  </svg>
);

const PANE_SYMBOLS: Record<SettingsPaneId, ReactNode> = {
  general: symbol(
    <>
      <circle cx="8" cy="8" r="2.2" />
      <path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6l1.4 1.4M11 11l1.4 1.4M3.6 12.4 5 11M11 5l1.4-1.4" />
    </>,
  ),
  appearance: symbol(
    <>
      <circle cx="8" cy="8" r="5.6" />
      <path d="M8 2.4a5.6 5.6 0 0 1 0 11.2Z" fill="#fff" />
    </>,
  ),
  dock: symbol(
    <>
      <rect x="1.8" y="2.6" width="12.4" height="10.8" rx="1.6" />
      <path d="M4.2 11h7.6" strokeWidth="2" />
    </>,
  ),
  wallpaper: symbol(
    <>
      <rect x="1.8" y="2.6" width="12.4" height="10.8" rx="1.6" />
      <path d="m2.4 12 3.8-4 2.8 2.8 1.8-1.8 3 3" strokeLinejoin="round" />
      <circle cx="10.8" cy="5.6" r="1.1" fill="#fff" stroke="none" />
    </>,
  ),
};

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
    >
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.4 10.4 3.6 3.6" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Styles ---------- */

const Layout = styled.div`
  display: grid;
  grid-template-columns: 216px 1fr;
  height: 100%;
  color: ${({ theme }) => theme.color.text};
  font-size: 13px;

  /* Phones: one column at a time (see data-view). */
  ${media.compact} {
    grid-template-columns: 1fr;
  }
  &[data-view="list"] > :last-child,
  &[data-view="pane"] > :first-child {
    display: none;
  }
  &[data-view="list"] > nav {
    margin-right: 8px;
  }
`;

/* Tahoe's floating sidebar: an inset rounded panel; the traffic lights sit in its top strip. */
const Sidebar = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  margin: 8px 0 8px 8px;
  padding: ${({ theme }) => theme.layout.unifiedToolbarHeight - 8}px 10px 10px;
  border: 0.5px solid ${({ theme }) => theme.color.border};
  border-radius: 12px;
  background: ${({ theme }) => theme.color.surfaceSunken};
  overflow: auto;
`;

const SearchField = styled.label`
  display: flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 9px;
  border-radius: 14px;
  background: rgba(120, 120, 128, 0.14);
  color: ${({ theme }) => theme.color.textMuted};

  input {
    flex: 1;
    min-width: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: ${({ theme }) => theme.color.text};
    font: inherit;
    font-size: 13px;
    outline: none;
  }
  input::placeholder {
    color: ${({ theme }) => theme.color.textMuted};
  }
  &:focus-within {
    box-shadow: 0 0 0 3px ${({ theme }) => theme.color.focus};
  }
`;

const PaneList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const SidebarButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 28px;
  padding: 0 6px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: default;

  &[aria-current="page"] {
    background: ${({ theme }) => theme.color.selection};
    color: #fff;
  }
  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.color.focus};
    outline-offset: -1px;
  }
`;

const PaneIcon = styled.span`
  display: grid;
  place-items: center;
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 5px;
  box-shadow: inset 0 0 0 0.5px rgba(255, 255, 255, 0.15);
`;

const Main = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
`;

/* The unified toolbar: back/forward and the pane title, level with the traffic lights. */
const Toolbar = styled.div`
  display: flex;
  flex: none;
  align-items: center;
  gap: 14px;
  height: ${({ theme }) => theme.layout.unifiedToolbarHeight}px;
  padding: 0 20px;

  /*
   * Phones, inside a pane: the window's title strip (traffic lights, drag area) covers this whole row
   * and takes every tap, so the back button and title get a row of their own below it: back on the
   * left and the title centred, like an iPhone navigation bar.
   */
  [data-view="pane"] & {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 8px;
    height: auto;
    padding: ${({ theme }) => theme.layout.unifiedToolbarHeight}px 16px 6px;
  }
`;

/* Phones: back to the list of panes. */
const BackButton = styled.button`
  justify-self: start;
  margin-left: -4px;
  padding: 6px 4px;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.color.selection};
  font: inherit;
  font-size: 15px;
  white-space: nowrap;
  cursor: pointer;
`;

const NavChevrons = styled.span`
  display: flex;
  gap: 14px;
  color: ${({ theme }) => theme.color.textMuted};
  font-size: 20px;
  line-height: 1;
  opacity: 0.6;
`;

const ToolbarTitle = styled.h3`
  margin: 0;
  overflow: hidden;
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
  text-overflow: ellipsis;

  /* Phones: centred between the back button and an empty column, as in iOS. */
  [data-view="pane"] & {
    font-size: 17px;
    text-align: center;
  }
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-height: 0;
  padding: 4px 20px 20px;
  overflow: auto;
`;

const Value = styled.span`
  color: ${({ theme }) => theme.color.textMuted};
  text-align: right;
`;

const Hero = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 0 4px;

  strong {
    margin-top: 10px;
    font-size: 22px;
    font-weight: 700;
  }
  span {
    color: ${({ theme }) => theme.color.textMuted};
    font-size: 11px;
  }
`;

const HeroIcon = styled.div`
  width: 72px;
  height: 72px;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.22));
`;

const Tiles = styled.div`
  display: flex;
  gap: 14px;
`;

const Tile = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 11px;
  cursor: default;

  &[aria-checked="true"] {
    font-weight: 600;
  }
`;

/* A miniature desktop with a window, in the look it selects; the chosen one gets an accent ring. */
const TilePreview = styled.span`
  position: relative;
  display: block;
  width: 68px;
  height: 46px;
  overflow: hidden;
  border-radius: 6px;
  outline: 3px solid transparent;
  outline-offset: 1px;
  box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.2);
  background: linear-gradient(135deg, #7dd3fc, #c084fc);

  & > span {
    position: absolute;
    inset: 11px 9px 0 15px;
    border-radius: 4px 4px 0 0;
    background: #fff;
  }
  &[data-look="dark"] {
    background: linear-gradient(135deg, #1e3a8a, #4c1d95);
  }
  &[data-look="dark"] > span {
    background: #2c2c2e;
  }
  &[data-look="system"] {
    background: linear-gradient(90deg, #7dd3fc 50%, #1e3a8a 50%);
  }
  &[data-look="system"] > span {
    background: linear-gradient(90deg, #fff 50%, #2c2c2e 50%);
  }
  ${Tile}[aria-checked="true"] & {
    outline-color: ${({ theme }) => theme.color.selection};
  }
`;

const CurrentWallpaper = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px;

  div {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  strong {
    font-size: 13px;
    font-weight: 600;
  }
  span {
    color: ${({ theme }) => theme.color.textMuted};
    font-size: 11px;
  }
`;

const CurrentPreview = styled.img`
  flex: none;
  width: 128px;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border-radius: 6px;
  box-shadow:
    0 0 0 0.5px rgba(0, 0, 0, 0.2),
    0 1px 3px rgba(0, 0, 0, 0.15);
`;

const Category = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;

  h4 {
    margin: 0;
    padding: 0 10px;
    font-size: 13px;
    font-weight: 700;
  }
`;

const ThumbGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 12px;
  padding: 0 2px;
`;

/* Selected: the system-blue ring macOS draws around the chosen wallpaper. */
const Thumb = styled.button`
  position: relative;
  aspect-ratio: 16 / 10;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 7px;
  background: ${({ theme }) => theme.color.surfaceSunken};
  box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.18);
  outline: 3px solid transparent;
  outline-offset: 2px;
  cursor: default;

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  img[data-half] {
    clip-path: inset(0 0 0 50%);
  }
  &[aria-pressed="true"] {
    outline-color: ${({ theme }) => theme.color.selection};
  }
  &:focus-visible {
    outline-color: ${({ theme }) => theme.color.focus};
  }
`;
