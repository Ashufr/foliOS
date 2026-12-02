"use client";

import { css, type Theme } from "@emotion/react";
import styled from "@emotion/styled";
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";

import { media } from "@/styles/theme";

import { useDockMagnification } from "../hooks/useDockMagnification";
import { useViewport } from "../hooks/useViewport";
import { animateDockBounce, openDockSlot } from "../motion/windowMotion";
import { APPS, getApp } from "../registry";
import { getPreferences, usePreference } from "../settings/preferences";
import { useFocusedApp, useOsActions, useOsState } from "../state/hooks";
import { workArea } from "../state/layout";
import { selectDockedApps } from "../state/osReducer";
import type { AppId } from "../types";
import { AppIcon } from "./AppIcon";
import { WindowThumbnail } from "./WindowThumbnail";

const DOCK_APPS = APPS.filter((app) => app.inDock);

/**
 * The macOS Dock: a Liquid Glass shelf with magnification, a label above the hovered icon, a dot
 * under running apps, and a bounce when an app opens. Clicking an app opens it; clicking the focused
 * app minimizes it; clicking a background or minimized app brings it forward. Minimized windows get
 * their own live thumbnails after a separator on the right; clicking one restores that window.
 */
export function Dock() {
  const state = useOsState();
  const { windows } = state;
  const docked = selectDockedApps(state);
  const viewport = useViewport();
  const focused = useFocusedApp();
  const os = useOsActions();
  const magnify = useDockMagnification();
  const [iconSize] = usePreference("dockIconSize");
  const [showIndicators] = usePreference("showIndicators");
  const icons = useRef(new Map<AppId, HTMLElement>());
  const running = useRef(new Set<AppId>());

  // A window was just minimized: open its slot smoothly (before this frame paints, so the Dock
  // never jumps to the wider size first).
  const previouslyDocked = useRef<AppId[]>([]);
  useLayoutEffect(() => {
    for (const app of docked) if (!previouslyDocked.current.includes(app)) openDockSlot(app);
    previouslyDocked.current = docked;
  }, [docked]);

  // Bounce an app's icon the moment it starts running, wherever it was opened from (Dock, desktop, Sherdil).
  useEffect(() => {
    for (const app of DOCK_APPS) {
      const isRunning = Boolean(windows[app.id]);
      const wasRunning = running.current.has(app.id);
      const icon = icons.current.get(app.id);
      if (isRunning && !wasRunning && icon && getPreferences().animateOpening) animateDockBounce(icon);
      if (isRunning) running.current.add(app.id);
      else running.current.delete(app.id);
    }
  }, [windows]);

  const activate = (app: AppId) => {
    const windowState = windows[app];
    if (!windowState) os.open(app);
    else if (focused === app && !windowState.minimized) os.minimize(app);
    else os.focus(app);
  };

  return (
    <Shelf
      aria-label="Dock"
      // The resting icon size is a visitor setting; every size below derives from this variable.
      style={
        {
          "--dock-icon-pref": `${iconSize}px`,
          "--dock-count": DOCK_APPS.length + docked.length,
        } as CSSProperties
      }
      onPointerMove={magnify.onPointerMove} onPointerLeave={magnify.onPointerLeave}>
      <Items>
        {DOCK_APPS.map((app) => {
          const isRunning = Boolean(windows[app.id]);
          return (
            <Item key={app.id}>
              <IconButton
                ref={magnify.register(app.id)}
                type="button"
                data-dock-app={app.id}
                aria-label={isRunning ? `${app.title}, open` : `Open ${app.title}`}
                onClick={() => activate(app.id)}
              >
                <Bouncer
                  ref={(element) => {
                    if (element) icons.current.set(app.id, element);
                    else icons.current.delete(app.id);
                  }}
                >
                  <AppIcon app={app} size="fill" />
                </Bouncer>
                <Label role="presentation">{app.title}</Label>
              </IconButton>
              <RunningDot data-running={isRunning && showIndicators} aria-hidden />
            </Item>
          );
        })}

        {/* Minimized windows: a separator, then one live thumbnail per window, as in macOS. */}
        {docked.length > 0 && <Divider role="separator" data-dock-divider aria-hidden />}
        {docked.map((app) => {
          const windowState = windows[app];
          if (!windowState) return null;
          const definition = getApp(app);
          const size = windowState.maximized ? workArea(viewport) : windowState.bounds;
          return (
            <Item key={`minimized-${app}`}>
              {/*
                The thumbnail contains real app UI (with its own buttons), so it can't live inside a
                <button>. The slot is a plain box; a transparent button laid over it handles clicks.
              */}
              <MinimizedSlot
                ref={magnify.register(`minimized-${app}`)}
                data-dock-slot={app}
                // The thumbnail appears only once the window has landed (not while pouring in or rising out).
                data-landed={windowState.minimized}
              >
                <ThumbnailFade data-dock-thumbnail>
                  <WindowThumbnail app={app} itemId={windowState.itemId} windowSize={size} />
                </ThumbnailFade>
                <SlotButton type="button" aria-label={`Restore ${definition.title}`} onClick={() => os.focus(app)} />
                <Label role="presentation">{definition.title}</Label>
              </MinimizedSlot>
              <RunningDot data-running={false} aria-hidden />
            </Item>
          );
        })}
      </Items>
    </Shelf>
  );
}

const Shelf = styled.nav`
  position: fixed;
  bottom: 8px;
  left: 50%;
  z-index: ${({ theme }) => theme.z.dock};
  translate: -50% 0;
  padding: 6px 8px 4px;
  border: 0.5px solid ${({ theme }) => theme.color.glassEdge};
  border-radius: ${({ theme }) => theme.radius.dock};
  background: ${({ theme }) => theme.color.glass};
  box-shadow:
    ${({ theme }) => theme.color.glassHighlight},
    ${({ theme }) => theme.shadow.glass};
  backdrop-filter: ${({ theme }) => theme.glassFilter};
  -webkit-backdrop-filter: ${({ theme }) => theme.glassFilter};
  /* The visitor's icon size (Settings > Desktop & Dock). */
  --dock-icon-size: var(--dock-icon-pref);

  ${media.compact} {
    right: 8px;
    left: 8px;
    translate: none;
    /*
     * Phones: shrink the icons so every one fits the screen (screen minus the 8px margins, the 8px padding
     * and the 4px gaps, shared by --dock-count tiles). Scrolls only if that ever falls short.
     */
    --dock-icon-size: min(
      var(--dock-icon-pref),
      calc((100vw - 40px - (var(--dock-count) - 1) * 4px) / var(--dock-count))
    );
    overflow-x: auto;
  }
`;

/*
 * Fixed height (rest icon + indicator row), like macOS: magnified icons grow *upward out of* the shelf,
 * so the glass background only widens and never gets taller.
 */
const Items = styled.ul`
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: calc(var(--dock-icon-size) + 6px);
  margin: 0;
  padding: 0;
  list-style: none;

  ${media.compact} {
    justify-content: space-around;
  }
`;

const Item = styled.li`
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  gap: 2px;
  height: 100%;
`;

/** Size and magnification behaviour shared by app icons and minimized-window slots. */
const dockTile = (theme: Theme) => css`
  position: relative;
  display: block;
  /* Never shrink to fit the fixed-height row: magnified tiles must overflow upward instead. */
  flex: none;
  width: var(--dock-icon-size);
  height: var(--dock-icon-size);
  /* Easing back to rest size after the pointer leaves; disabled while actively magnifying. */
  transition:
    width ${theme.motion.normal} ${theme.motion.ease},
    height ${theme.motion.normal} ${theme.motion.ease};

  &[data-magnifying="true"] {
    transition: none;
  }
`;

const IconButton = styled.button`
  ${({ theme }) => dockTile(theme)};
  padding: 0;
  border: 0;
  background: none;
  cursor: default;
`;

/* A minimized window's place in the Dock: the live thumbnail plus a click target over it. */
const MinimizedSlot = styled.div`
  ${({ theme }) => dockTile(theme)};
`;

const SlotButton = styled.button`
  position: absolute;
  inset: 0;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  cursor: default;
`;

/* Bounce wrapper: the bounce animation moves this, while magnification resizes the button. */
const Bouncer = styled.span`
  display: block;
  width: 100%;
  height: 100%;

  /* Pressed icons darken, as in the macOS Dock. */
  ${IconButton}:active & {
    filter: brightness(0.7);
  }
`;

/* The app name in a glass bubble above the icon, shown on hover or keyboard focus. */
const Label = styled.span`
  position: absolute;
  bottom: calc(100% + 12px);
  left: 50%;
  translate: -50% 0;
  padding: 4px 10px;
  border: 0.5px solid ${({ theme }) => theme.color.glassEdge};
  border-radius: 8px;
  background: ${({ theme }) => theme.color.glassStrong};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  backdrop-filter: ${({ theme }) => theme.glassFilter};
  -webkit-backdrop-filter: ${({ theme }) => theme.glassFilter};
  color: ${({ theme }) => theme.color.text};
  font-size: ${({ theme }) => theme.fontSize.md};
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity ${({ theme }) => theme.motion.fast};

  ${media.finePointer} {
    ${IconButton}:hover &,
    ${IconButton}:focus-visible &,
    ${MinimizedSlot}:hover &,
    ${SlotButton}:focus-visible + & {
      opacity: 1;
    }
  }
`;

const RunningDot = styled.span`
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: ${({ theme }) => theme.color.onWallpaper};
  opacity: 0;
  transition: opacity ${({ theme }) => theme.motion.normal};

  &[data-running="true"] {
    opacity: 0.75;
  }
`;

/* The thin vertical line macOS draws between apps and minimized windows / Trash. */
const Divider = styled.li`
  align-self: center;
  width: 1px;
  height: calc(var(--dock-icon-size) - 8px);
  margin: 0 4px;
  background: ${({ theme }) => theme.color.glassEdge};
  opacity: 0.8;
`;

/*
 * Shown only while the window is minimized. The cross-fades with the genie are timed by the window
 * animations (windowMotion), not a CSS transition, which would lag behind them.
 */
const ThumbnailFade = styled.span`
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;

  ${MinimizedSlot}[data-landed="true"] & {
    opacity: 1;
  }
`;
