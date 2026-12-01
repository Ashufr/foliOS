"use client";

import { lazy, type ComponentType, type LazyExoticComponent } from "react";

import { APPS } from "./registry";
import type { AppId, AppProps } from "./types";

/**
 * One lazy component per app, created once and shared by windows and Dock thumbnails:
 * an app's code downloads the first time it's shown, then both reuse it.
 */
export const APP_COMPONENTS = Object.fromEntries(APPS.map((app) => [app.id, lazy(app.load)])) as Record<
  AppId,
  LazyExoticComponent<ComponentType<AppProps>>
>;
