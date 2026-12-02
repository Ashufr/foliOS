import { describe, expect, it } from "vitest";

import { resolveTarget } from "../registry";
import { initialOsState, osReducer, selectDockedApps, selectFocusedApp, type OsState } from "./osReducer";

const viewport = { width: 1440, height: 900 };
const open = (state: OsState, app: "about" | "projects" | "resume", itemId: string | null = null) =>
  osReducer(state, { type: "open", app, itemId, defaultSize: { width: 600, height: 500 }, viewport });

describe("osReducer", () => {
  it("opens a window and focuses it", () => {
    const state = open(initialOsState, "about");
    expect(state.windows.about).toMatchObject({ app: "about", minimized: false, maximized: false });
    expect(selectFocusedApp(state)).toBe("about");
  });

  it("re-opening an open app focuses it instead of creating a second window", () => {
    let state = open(open(initialOsState, "about"), "projects");
    state = open(state, "about");
    expect(Object.keys(state.windows)).toHaveLength(2);
    expect(state.order).toEqual(["projects", "about"]);
  });

  it("opening with an item selects it; opening without one keeps the current item", () => {
    let state = open(initialOsState, "projects", "bre");
    expect(state.windows.projects?.itemId).toBe("bre");
    state = open(state, "projects");
    expect(state.windows.projects?.itemId).toBe("bre");
  });

  it("cascades new windows so they don't stack exactly on top of each other", () => {
    const state = open(open(initialOsState, "about"), "resume");
    expect(state.windows.resume?.bounds.x).not.toBe(state.windows.about?.bounds.x);
  });

  it("minimizing hands focus to the next window; focusing restores it", () => {
    let state = open(open(initialOsState, "about"), "projects");
    state = osReducer(state, { type: "minimize", app: "projects" });
    expect(selectFocusedApp(state)).toBe("about");
    state = osReducer(state, { type: "focus", app: "projects" });
    expect(state.windows.projects?.minimized).toBe(false);
    expect(selectFocusedApp(state)).toBe("projects");
  });

  it("closing removes the window and its focus entry", () => {
    const state = osReducer(open(initialOsState, "about"), { type: "close", app: "about" });
    expect(state.windows.about).toBeUndefined();
    expect(state.order).toEqual([]);
  });

  it("gives minimized windows a Dock slot, ordered by when they were minimized", () => {
    let state = open(open(initialOsState, "about"), "projects");
    state = osReducer(state, { type: "dock", app: "projects", at: 100 });
    state = osReducer(state, { type: "minimize", app: "projects" });
    state = osReducer(state, { type: "dock", app: "about", at: 200 });
    state = osReducer(state, { type: "minimize", app: "about" });
    expect(selectDockedApps(state)).toEqual(["projects", "about"]);
  });

  it("docking twice keeps the original slot position", () => {
    let state = osReducer(open(initialOsState, "about"), { type: "dock", app: "about", at: 100 });
    state = osReducer(state, { type: "dock", app: "about", at: 999 });
    expect(state.windows.about?.dockedAt).toBe(100);
  });

  it("releases the slot only after the window is restored", () => {
    let state = osReducer(open(initialOsState, "about"), { type: "dock", app: "about", at: 100 });
    state = osReducer(state, { type: "minimize", app: "about" });
    // An undock while still minimized (e.g. a stale restore finishing) must not drop the slot.
    expect(osReducer(state, { type: "undock", app: "about" }).windows.about?.dockedAt).toBe(100);

    state = osReducer(state, { type: "focus", app: "about" }); // restore
    state = osReducer(state, { type: "undock", app: "about" });
    expect(state.windows.about?.dockedAt).toBeNull();
    expect(selectDockedApps(state)).toEqual([]);
  });

  it("ignores actions for windows that aren't open", () => {
    expect(osReducer(initialOsState, { type: "minimize", app: "about" })).toBe(initialOsState);
    expect(osReducer(initialOsState, { type: "close", app: "about" })).toBe(initialOsState);
  });
});

describe("resolveTarget", () => {
  it("accepts real apps and items", () => {
    expect(resolveTarget("projects")).toEqual({ app: "projects", itemId: null });
    expect(resolveTarget("projects/bre")).toEqual({ app: "projects", itemId: "bre" });
    expect(resolveTarget(" Projects/BRE ")).toEqual({ app: "projects", itemId: "bre" });
  });

  it.each([["terminal"], ["projects/made-up"], ["projects/bre/extra"], [""], ["../etc"]])(
    "rejects %j",
    (value) => {
      expect(resolveTarget(value)).toBeNull();
    },
  );
});
