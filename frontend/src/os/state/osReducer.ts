import type { AppId, Bounds, Size, WindowState } from "../types";
import { initialBounds, type Viewport } from "./layout";

export type OsState = {
  /** Open windows by app (one window per app). */
  windows: Partial<Record<AppId, WindowState>>;
  /** Focus order, oldest first: the last visible entry is the focused window. */
  order: AppId[];
};

export type OsReducerAction =
  /** `defaultSize` and `viewport` place a new window; ignored when the window is already open. */
  | { type: "open"; app: AppId; itemId: string | null; defaultSize: Size; viewport: Viewport }
  | { type: "close"; app: AppId }
  | { type: "focus"; app: AppId }
  | { type: "minimize"; app: AppId }
  /** Give the window a slot in the Dock (before the minimize animation, so it has a target). */
  | { type: "dock"; app: AppId; at: number }
  /** Remove the window's Dock slot (after the restore animation has left it). */
  | { type: "undock"; app: AppId }
  | { type: "toggleMaximize"; app: AppId }
  | { type: "setBounds"; app: AppId; bounds: Bounds }
  | { type: "selectItem"; app: AppId; itemId: string | null };

export const initialOsState: OsState = { windows: {}, order: [] };

const bringToFront = (order: AppId[], app: AppId) => [...order.filter((id) => id !== app), app];

function updateWindow(state: OsState, app: AppId, patch: Partial<WindowState>): OsState {
  const current = state.windows[app];
  if (!current) return state;
  return { ...state, windows: { ...state.windows, [app]: { ...current, ...patch } } };
}

/**
 * Pure window-manager logic. Unknown or closed windows make every action a no-op,
 * so stray events (e.g. a drag ending after close) can never corrupt state.
 */
export function osReducer(state: OsState, action: OsReducerAction): OsState {
  switch (action.type) {
    case "open": {
      const existing = state.windows[action.app];
      const win: WindowState = existing
        ? { ...existing, minimized: false, itemId: action.itemId ?? existing.itemId }
        : {
            app: action.app,
            itemId: action.itemId,
            minimized: false,
            maximized: false,
            dockedAt: null,
            bounds: initialBounds(action.defaultSize, action.viewport, Object.keys(state.windows).length),
          };
      return {
        windows: { ...state.windows, [action.app]: win },
        order: bringToFront(state.order, action.app),
      };
    }

    case "close": {
      if (!state.windows[action.app]) return state;
      const windows = { ...state.windows };
      delete windows[action.app];
      return { windows, order: state.order.filter((id) => id !== action.app) };
    }

    case "focus": {
      const win = state.windows[action.app];
      if (!win) return state;
      const isFront = state.order[state.order.length - 1] === action.app;
      if (isFront && !win.minimized) return state;
      return {
        windows: { ...state.windows, [action.app]: { ...win, minimized: false } },
        order: bringToFront(state.order, action.app),
      };
    }

    case "minimize":
      return updateWindow(state, action.app, { minimized: true });

    case "dock": {
      const win = state.windows[action.app];
      if (!win || win.dockedAt !== null) return state;
      return updateWindow(state, action.app, { dockedAt: action.at });
    }

    case "undock": {
      const win = state.windows[action.app];
      // A window still minimized keeps its slot (an undock racing a new minimize must not remove it).
      if (!win || win.dockedAt === null || win.minimized) return state;
      return updateWindow(state, action.app, { dockedAt: null });
    }

    case "toggleMaximize": {
      const win = state.windows[action.app];
      return win ? updateWindow(state, action.app, { maximized: !win.maximized }) : state;
    }

    case "setBounds":
      return updateWindow(state, action.app, { bounds: action.bounds, maximized: false });

    case "selectItem":
      return updateWindow(state, action.app, { itemId: action.itemId });
  }
}

/** Windows with a Dock slot (minimized, or animating in/out of the Dock), oldest first, as macOS orders them. */
export function selectDockedApps(state: OsState): AppId[] {
  return (Object.values(state.windows) as WindowState[])
    .filter((win) => win.dockedAt !== null)
    .sort((a, b) => (a.dockedAt ?? 0) - (b.dockedAt ?? 0))
    .map((win) => win.app);
}

/** The focused window: the most recently focused one that isn't minimized. */
export function selectFocusedApp(state: OsState): AppId | null {
  for (let i = state.order.length - 1; i >= 0; i--) {
    const app = state.order[i];
    if (!state.windows[app]?.minimized) return app;
  }
  return null;
}
