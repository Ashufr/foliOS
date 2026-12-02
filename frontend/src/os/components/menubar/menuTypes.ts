import type { ReactNode } from "react";

export type MenuAction = {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  /** Shows a checkmark (e.g. the focused window in the Window menu). */
  checked?: boolean;
};

export type MenuEntry = MenuAction | "separator";

export type MenuDefinition = {
  id: string;
  /** Text (or a custom element such as the logo) shown in the menu bar. */
  title: ReactNode;
  /** Accessible name when the title isn't plain text. */
  label: string;
  /** The app-name menu is bold, like macOS. */
  bold?: boolean;
  items: MenuEntry[];
};
