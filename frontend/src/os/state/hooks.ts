"use client";

import { useContext } from "react";

import type { AppId, WindowState } from "../types";
import { OsActionsContext, OsStateContext, type OsActions } from "./OsProvider";
import { selectFocusedApp, type OsState } from "./osReducer";

function useRequiredContext<T>(context: React.Context<T | null>, name: string): T {
  const value = useContext(context);
  if (value === null) throw new Error(`${name} must be used inside <OsProvider>`);
  return value;
}

/** Window-manager actions. Stable for the app's lifetime, so it's safe in effect dependencies. */
export function useOsActions(): OsActions {
  return useRequiredContext(OsActionsContext, "useOsActions");
}

/** Full window-manager state. Re-renders on every window change; prefer the narrower hooks below. */
export function useOsState(): OsState {
  return useRequiredContext(OsStateContext, "useOsState");
}

export function useWindow(app: AppId): WindowState | undefined {
  return useOsState().windows[app];
}

export function useFocusedApp(): AppId | null {
  return selectFocusedApp(useOsState());
}

/** Stacking position of a window (0 = bottom), used for z-index. */
export function useStackIndex(app: AppId): number {
  return useOsState().order.indexOf(app);
}
