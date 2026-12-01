"use client";

import { ChatWidget } from "@/components/chat/ChatWidget";

import { Desktop } from "./components/Desktop";
import { Dock } from "./components/Dock";
import { MenuBar } from "./components/menubar/MenuBar";
import { WindowManager } from "./components/WindowManager";
import { useDeepLink } from "./hooks/useDeepLink";
import { OsProvider } from "./state/OsProvider";

/** The whole foliOS desktop: menu bar, wallpaper, windows, dock, and Sherdil. */
export function FoliOS() {
  return (
    <OsProvider>
      <Shell />
    </OsProvider>
  );
}

function Shell() {
  useDeepLink();
  return (
    <>
      <MenuBar />
      <Desktop />
      <WindowManager />
      <Dock />
      <ChatWidget />
    </>
  );
}
