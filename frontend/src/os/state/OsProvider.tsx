"use client";

import { createContext, useMemo, useReducer, useRef, type ReactNode } from "react";

import { readViewport } from "../hooks/useViewport";
import { getApp, resolveTarget } from "../registry";
import type { AppId, Bounds, OsAction } from "../types";
import { initialOsState, osReducer, type OsState } from "./osReducer";

/** Outcome of running an OsAction, so callers (Sherdil) can tell the visitor what happened. */
export type RunResult = { ok: true; label: string } | { ok: false; reason: string };

/**
 * Animated operations a mounted window performs on itself (it owns the DOM node to animate).
 * Windows register one on mount, so the Dock, menu bar and Sherdil can say "minimize Projects"
 * and get the full macOS animation instead of an instant state change.
 */
export type WindowController = {
  close: () => void;
  minimize: () => void;
};

export type OsActions = {
  open: (app: AppId, itemId?: string | null) => void;
  /** Animated close (falls back to an instant close if the window isn't mounted). */
  close: (app: AppId) => void;
  /** Animated minimize into the Dock (falls back to instant). */
  minimize: (app: AppId) => void;
  focus: (app: AppId) => void;
  toggleMaximize: (app: AppId) => void;
  setBounds: (app: AppId, bounds: Bounds) => void;
  selectItem: (app: AppId, itemId: string | null) => void;
  /** Called by a window when its exit animation has finished. */
  commitClose: (app: AppId) => void;
  commitMinimize: (app: AppId) => void;
  /** Minimize, step 1: give the window its Dock slot so the animation has a target. */
  dockWindow: (app: AppId) => void;
  /** Restore, last step: remove the Dock slot once the window has poured back out of it. */
  undockWindow: (app: AppId) => void;
  /** Windows register their animated controller; returns the unregister function. */
  registerWindow: (app: AppId, controller: WindowController) => () => void;
  /** Entry point for untrusted commands (Sherdil, deep links): validates the target, then acts. */
  run: (action: OsAction) => RunResult;
};

export const OsStateContext = createContext<OsState | null>(null);
export const OsActionsContext = createContext<OsActions | null>(null);

/**
 * Owns window-manager state. State and actions are separate contexts: components that only
 * trigger actions (dock buttons, Sherdil) never re-render when a window moves or gains focus.
 */
export function OsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(osReducer, initialOsState);
  const controllers = useRef(new Map<AppId, WindowController>());

  const actions = useMemo<OsActions>(() => {
    const open = (app: AppId, itemId: string | null = null) => {
      const { width, height } = readViewport();
      dispatch({ type: "open", app, itemId, defaultSize: getApp(app).defaultSize, viewport: { width, height } });
    };

    const commitClose = (app: AppId) => dispatch({ type: "close", app });
    const commitMinimize = (app: AppId) => dispatch({ type: "minimize", app });
    const close = (app: AppId) => (controllers.current.get(app)?.close ?? (() => commitClose(app)))();
    const minimize = (app: AppId) => (controllers.current.get(app)?.minimize ?? (() => commitMinimize(app)))();

    const describe = (app: AppId, itemId: string | null) => {
      const definition = getApp(app);
      const item = itemId ? definition.items?.find((candidate) => candidate.id === itemId) : undefined;
      return item ? `${item.title} in ${definition.title}` : definition.title;
    };

    return {
      open,
      close,
      minimize,
      commitClose,
      commitMinimize,
      dockWindow: (app) => dispatch({ type: "dock", app, at: Date.now() }),
      undockWindow: (app) => dispatch({ type: "undock", app }),
      focus: (app) => dispatch({ type: "focus", app }),
      toggleMaximize: (app) => dispatch({ type: "toggleMaximize", app }),
      setBounds: (app, bounds) => dispatch({ type: "setBounds", app, bounds }),
      selectItem: (app, itemId) => dispatch({ type: "selectItem", app, itemId }),
      registerWindow: (app, controller) => {
        controllers.current.set(app, controller);
        return () => {
          if (controllers.current.get(app) === controller) controllers.current.delete(app);
        };
      },
      run: (action) => {
        switch (action.type) {
          case "open": {
            const resolved = resolveTarget(action.target);
            if (!resolved) return { ok: false, reason: `Nothing called "${action.target}" here.` };
            open(resolved.app, resolved.itemId);
            return { ok: true, label: describe(resolved.app, resolved.itemId) };
          }
          case "close": {
            const resolved = resolveTarget(action.target);
            if (!resolved) return { ok: false, reason: `Nothing called "${action.target}" here.` };
            close(resolved.app);
            return { ok: true, label: describe(resolved.app, null) };
          }
          case "start_tour":
            return { ok: false, reason: "Tours are coming soon." };
        }
      },
    };
  }, []);

  return (
    <OsActionsContext.Provider value={actions}>
      <OsStateContext.Provider value={state}>{children}</OsStateContext.Provider>
    </OsActionsContext.Provider>
  );
}
