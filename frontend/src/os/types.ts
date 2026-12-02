import type { ComponentType } from "react";

/** Every app foliOS can open. Adding an app = adding an id here and an entry in the registry. */
export type AppId =
  | "apps"
  | "about"
  | "projects"
  | "experience"
  | "skills"
  | "resume"
  | "contact"
  | "settings";

/**
 * A thing that can be opened, as a string: "projects" (an app) or "projects/bre" (an item inside it).
 * This is the shape Sherdil, intent matching, deep links and tours all use.
 */
export type Target = AppId | `${AppId}/${string}`;

/**
 * Commands the OS accepts from outside the shell: Sherdil's chat (Tier 0 intents and backend `action`
 * events), deep links and tours. Targets arrive as untrusted strings and are validated against the registry.
 */
export type OsAction =
  | { type: "open"; target: string }
  | { type: "close"; target: string }
  | { type: "start_tour"; tour: string };

export type Bounds = { x: number; y: number; width: number; height: number };
export type Size = { width: number; height: number };

export type WindowState = {
  app: AppId;
  /** Selected item inside the app (e.g. "bre" in Projects), or null for the app's home view. */
  itemId: string | null;
  /** Hidden in the Dock. */
  minimized: boolean;
  maximized: boolean;
  /**
   * When the window got its Dock slot (ms), or null if it has none. The slot appears just before the
   * minimize animation (so the window has somewhere to pour into) and leaves after the restore animation.
   */
  dockedAt: number | null;
  bounds: Bounds;
};

/** Props every app component receives from its window. */
export type AppProps = {
  itemId: string | null;
  /** Navigate inside the app (null = back to the app's home view). */
  onSelectItem: (itemId: string | null) => void;
};

export type AppItem = {
  id: string;
  title: string;
  aliases: readonly string[];
};

export type AppDefinition = {
  id: AppId;
  title: string;
  /** Short line describing the app: used by Spotlight, tooltips and Sherdil. */
  description: string;
  /**
   * Optional finished icon image (1024×1024, macOS rounded-square shape) under public/. Without it the
   * icon is drawn in code (os/icons/appArt), or as `glyph` on `tint` for apps without drawn art.
   */
  icon?: string;
  /** Glyph shown on the tile for apps without drawn art. */
  glyph: string;
  /** Tile gradient for apps without a palette tile in os/icons/appArt. */
  tint: string;
  /** Other names people use for this app (intent matching). */
  aliases: readonly string[];
  defaultSize: Size;
  minSize: Size;
  /**
   * "titled" (default): a title bar with the title centred. "unified": like macOS System Settings, the
   * app's content runs up under a transparent, draggable bar holding just the traffic lights, and the
   * app draws its own toolbar title (and leaves room for the lights).
   */
  chrome?: "titled" | "unified";
  inDock: boolean;
  /** Lazy-loaded so an app's code only downloads when it's first opened. */
  load: () => Promise<{ default: ComponentType<AppProps> }>;
  items?: readonly AppItem[];
};
