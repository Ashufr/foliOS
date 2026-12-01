import { theme } from "@/styles/theme";

import type { Bounds, Size } from "../types";

export type Viewport = { width: number; height: number };

const CASCADE_STEP = 28;
const EDGE_GAP = 16;

/** Area windows may occupy: the viewport minus the menu bar and the dock. */
export function workArea(viewport: Viewport): Bounds {
  const top = theme.layout.menuBarHeight;
  const bottom = theme.layout.dockHeight;
  return { x: 0, y: top, width: viewport.width, height: Math.max(0, viewport.height - top - bottom) };
}

/**
 * Where a newly opened window goes: its default size (shrunk to fit), centred, then cascaded
 * by a small offset per already-open window so new windows don't land exactly on top of old ones.
 */
export function initialBounds(size: Size, viewport: Viewport, cascadeIndex: number): Bounds {
  const area = workArea(viewport);
  const width = Math.min(size.width, area.width - EDGE_GAP * 2);
  const height = Math.min(size.height, area.height - EDGE_GAP * 2);
  const offset = (cascadeIndex % 6) * CASCADE_STEP;

  return clampBounds(
    {
      x: Math.round(area.x + (area.width - width) / 2 + offset),
      y: Math.round(area.y + (area.height - height) / 2 + offset - CASCADE_STEP),
      width,
      height,
    },
    viewport,
  );
}

/** Keeps at least the title bar reachable, so a window can never be dragged fully off-screen. */
export function clampBounds(bounds: Bounds, viewport: Viewport): Bounds {
  const area = workArea(viewport);
  const minVisible = 120;
  return {
    ...bounds,
    x: Math.min(Math.max(bounds.x, minVisible - bounds.width), area.x + area.width - minVisible),
    y: Math.min(Math.max(bounds.y, area.y), area.y + area.height - 40),
  };
}
