"use client";

import { createElement, useMemo } from "react";

import { requestSherdil } from "../../assistant/sherdilEvents";
import { APPS, getApp } from "../../registry";
import { useFocusedApp, useOsActions, useOsState } from "../../state/hooks";
import { useThemeMode } from "../../theme/themeMode";
import { BrandLogo } from "./BrandLogo";
import type { MenuDefinition, MenuEntry } from "./menuTypes";

/** Builds the menu bar's menus from the current window state (focused app, open windows, theme). */
export function useMenus(): MenuDefinition[] {
  const { windows, order } = useOsState();
  const focused = useFocusedApp();
  const os = useOsActions();
  const { mode, setMode } = useThemeMode();

  return useMemo(() => {
    const focusedTitle = focused ? getApp(focused).title : "foliOS";
    const toggleTheme = () => setMode(mode === "dark" ? "light" : "dark");
    const openWindows = order.filter((app) => windows[app]);

    const logoMenu: MenuDefinition = {
      id: "logo",
      label: "foliOS menu",
      title: createElement(BrandLogo),
      items: [
        { label: "About foliOS", onSelect: () => os.open("settings", "general") },
        "separator",
        { label: "System Settings…", onSelect: () => os.open("settings") },
        { label: "Apps", onSelect: () => os.open("apps") },
        "separator",
        { label: mode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode", onSelect: toggleTheme },
        "separator",
        { label: "Restart…", onSelect: () => window.location.reload() },
      ],
    };

    const appMenu: MenuDefinition = {
      id: "app",
      label: `${focusedTitle} menu`,
      title: focusedTitle,
      bold: true,
      items: focused
        ? [
            { label: `Hide ${focusedTitle}`, onSelect: () => os.minimize(focused) },
            { label: `Quit ${focusedTitle}`, onSelect: () => os.close(focused) },
          ]
        : [{ label: "About foliOS", onSelect: () => os.open("settings", "general") }],
    };

    const fileMenu: MenuDefinition = {
      id: "file",
      label: "File",
      title: "File",
      items: APPS.map((app) => ({ label: `Open ${app.title}`, onSelect: () => os.open(app.id) })),
    };

    const viewMenu: MenuDefinition = {
      id: "view",
      label: "View",
      title: "View",
      items: [
        { label: mode === "dark" ? "Light Mode" : "Dark Mode", onSelect: toggleTheme },
        {
          label: "Enter Full Screen",
          onSelect: () => void document.documentElement.requestFullscreen?.().catch(() => undefined),
        },
      ],
    };

    const windowItems: MenuEntry[] = openWindows.map((app) => ({
      label: getApp(app).title,
      checked: app === focused,
      onSelect: () => os.focus(app),
    }));
    const windowMenu: MenuDefinition = {
      id: "window",
      label: "Window",
      title: "Window",
      items: [
        { label: "Minimize", disabled: !focused, onSelect: () => focused && os.minimize(focused) },
        { label: "Zoom", disabled: !focused, onSelect: () => focused && os.toggleMaximize(focused) },
        ...(windowItems.length > 0 ? (["separator", ...windowItems] as MenuEntry[]) : []),
      ],
    };

    const helpMenu: MenuDefinition = {
      id: "help",
      label: "Help",
      title: "Help",
      items: [
        { label: "Ask Sherdil…", onSelect: requestSherdil },
        { label: "Take the Tour (coming soon)", disabled: true, onSelect: () => undefined },
      ],
    };

    return [logoMenu, appMenu, fileMenu, viewMenu, windowMenu, helpMenu];
  }, [focused, mode, order, os, setMode, windows]);
}
