import { SETTINGS_PANES } from "@/apps/settings/panes";
import { projects } from "@/data/profile";

import type { AppDefinition, AppId, AppItem } from "./types";

/** App icons live in public/os/icons/<app-id>.png (see docs/ASSETS.md). */
const appIcon = (id: string) => `/os/icons/${id}.png`;

/**
 * The single catalogue of everything foliOS can open. The Apps launcher, dock, window manager, Sherdil's
 * intent matching and deep links all read from here, so a new app or item only needs adding once.
 */
export const APPS: readonly AppDefinition[] = [
  {
    id: "apps",
    icon: appIcon("apps"),
    title: "Apps",
    description: "Every app in foliOS, in one place.",
    glyph: "🔳",
    tint: "linear-gradient(135deg, #a5b4fc, #f0abfc)",
    aliases: ["apps", "all apps", "applications", "launchpad", "app library", "home screen"],
    defaultSize: { width: 720, height: 520 },
    minSize: { width: 380, height: 320 },
    inDock: true,
    load: () => import("@/apps/apps/AppsApp"),
  },
  {
    id: "about",
    icon: appIcon("about"),
    title: "About Ashu",
    description: "Who Harashish (Ashu) is, in one window.",
    glyph: "👋",
    tint: "linear-gradient(135deg, #f9a8d4, #ec4899)",
    aliases: ["about", "about me", "who is ashu", "harashish", "profile", "intro", "bio"],
    defaultSize: { width: 560, height: 520 },
    minSize: { width: 360, height: 320 },
    inDock: true,
    load: () => import("@/apps/about/AboutApp"),
  },
  {
    id: "projects",
    icon: appIcon("projects"),
    title: "Projects",
    description: "What he has built at work: rule engines, portals, AI infrastructure.",
    glyph: "🗂️",
    tint: "linear-gradient(135deg, #93c5fd, #6366f1)",
    aliases: ["projects", "work", "portfolio", "what he built", "case studies"],
    defaultSize: { width: 760, height: 560 },
    minSize: { width: 420, height: 360 },
    inDock: true,
    load: () => import("@/apps/projects/ProjectsApp"),
    items: projects.map<AppItem>((p) => ({
      id: p.id,
      title: p.title,
      aliases: [p.shortTitle.toLowerCase(), ...p.aliases],
    })),
  },
  {
    id: "experience",
    icon: appIcon("experience"),
    title: "Experience",
    description: "Roles, timeline, awards and education.",
    glyph: "🧭",
    tint: "linear-gradient(135deg, #fcd34d, #f97316)",
    aliases: ["experience", "timeline", "career", "jobs", "work history", "awards", "education"],
    defaultSize: { width: 600, height: 560 },
    minSize: { width: 380, height: 340 },
    inDock: true,
    load: () => import("@/apps/experience/ExperienceApp"),
  },
  {
    id: "skills",
    icon: appIcon("skills"),
    title: "Skills",
    description: "Languages, frameworks and tools he works with.",
    glyph: "🧩",
    tint: "linear-gradient(135deg, #86efac, #14b8a6)",
    aliases: ["skills", "tech stack", "stack", "technologies", "tools"],
    defaultSize: { width: 560, height: 480 },
    minSize: { width: 360, height: 300 },
    inDock: true,
    load: () => import("@/apps/skills/SkillsApp"),
  },
  {
    id: "resume",
    icon: appIcon("resume"),
    title: "Resume",
    description: "His resume, to view or download.",
    glyph: "📄",
    tint: "linear-gradient(135deg, #e5e7eb, #9ca3af)",
    aliases: ["resume", "cv", "curriculum vitae"],
    defaultSize: { width: 640, height: 720 },
    minSize: { width: 380, height: 400 },
    inDock: true,
    load: () => import("@/apps/resume/ResumeApp"),
  },
  {
    id: "contact",
    icon: appIcon("contact"),
    title: "Contact",
    description: "Email, LinkedIn and how to reach him.",
    glyph: "✉️",
    tint: "linear-gradient(135deg, #c4b5fd, #8b5cf6)",
    aliases: ["contact", "email", "mail", "linkedin", "hire", "hire him", "reach out"],
    defaultSize: { width: 480, height: 420 },
    minSize: { width: 340, height: 300 },
    inDock: true,
    load: () => import("@/apps/contact/ContactApp"),
  },
  {
    id: "settings",
    icon: appIcon("settings"),
    title: "Settings",
    description: "Appearance, Dock behaviour, and what foliOS is built with.",
    glyph: "⚙️",
    tint: "linear-gradient(135deg, #d1d5db, #6b7280)",
    aliases: ["settings", "system settings", "preferences", "control panel"],
    defaultSize: { width: 740, height: 560 },
    minSize: { width: 560, height: 360 },
    chrome: "unified",
    inDock: true,
    load: () => import("@/apps/settings/SettingsApp"),
    items: SETTINGS_PANES.map<AppItem>((pane) => ({ id: pane.id, title: pane.title, aliases: pane.aliases })),
  },
];

const byId = new Map<AppId, AppDefinition>(APPS.map((app) => [app.id, app]));

export function getApp(id: AppId): AppDefinition {
  const app = byId.get(id);
  if (!app) throw new Error(`Unknown app: ${id}`);
  return app;
}

export function isAppId(value: string): value is AppId {
  return byId.has(value as AppId);
}

/**
 * Validates an untrusted target string ("projects" or "projects/bre") against the registry.
 * Returns null for anything that isn't a real app or item, so Sherdil can never open made-up things.
 */
export function resolveTarget(target: string): { app: AppId; itemId: string | null } | null {
  const [appPart, itemPart, ...rest] = target.trim().toLowerCase().split("/");
  if (rest.length > 0 || !appPart || !isAppId(appPart)) return null;
  if (itemPart === undefined || itemPart === "") return { app: appPart, itemId: null };

  const item = getApp(appPart).items?.find((candidate) => candidate.id === itemPart);
  return item ? { app: appPart, itemId: item.id } : null;
}
