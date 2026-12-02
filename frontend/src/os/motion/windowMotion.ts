import { theme } from "@/styles/theme";

import type { MinimizeEffect } from "../settings/preferences";
import type { AppId, Bounds } from "../types";

/**
 * macOS-style window animations, using the Web Animations API on the window element.
 * Every function is a no-op (resolves immediately) when the visitor prefers reduced motion.
 */

const EASE_OUT = theme.motion.ease;
const EASE_IN = "cubic-bezier(0.55, 0, 0.75, 0.15)";
const EASE_IN_OUT = "cubic-bezier(0.45, 0, 0.25, 1)";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const translate = (x: number, y: number) => `translate3d(${x}px, ${y}px, 0)`;

/** Breathing room around a minimized window's thumbnail inside its Dock slot, as a fraction of the slot. */
export const THUMBNAIL_INSET = 0.06;

const dockSlot = (app: AppId) => document.querySelector<HTMLElement>(`[data-dock-slot="${app}"]`);
/** The Dock list item holding a minimized window's slot: the element whose width opens and closes. */
const dockSlotItem = (app: AppId) => dockSlot(app)?.closest<HTMLElement>("li") ?? null;
const dockDivider = () => document.querySelector<HTMLElement>("[data-dock-divider]");

/** The live thumbnail inside a minimized window's Dock slot. */
export function dockThumbnail(app: AppId): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-dock-slot="${app}"] [data-dock-thumbnail]`);
}

/**
 * Where a minimized window lives in the Dock right now: its thumbnail slot, or (if the slot isn't
 * rendered, e.g. on very small screens) the app's own Dock icon.
 */
export function dockTargetRect(app: AppId): DOMRect | null {
  const icon = document.querySelector<HTMLElement>(`[data-dock-app="${app}"]`);
  return (dockSlot(app) ?? icon)?.getBoundingClientRect() ?? null;
}

/** Final slot positions, measured before the slot starts opening (see openDockSlot). */
const landingRects = new Map<AppId, DOMRect>();

/**
 * Where a window being minimized will land: its slot's position once the Dock has finished making
 * room. The slot is still opening while the genie runs, so its live position would be wrong.
 */
export function dockLandingRect(app: AppId): DOMRect | null {
  const landing = landingRects.get(app);
  landingRects.delete(app);
  return landing ?? dockTargetRect(app);
}

const SLOT_OPEN_MS = 300;
const SLOT_CLOSE_MS = 260;

/** The Dock's gap between items: a new item adds it immediately, so the animation starts by cancelling it. */
const dockGap = (item: HTMLElement) =>
  parseFloat(getComputedStyle(item.parentElement ?? item).columnGap) || 0;

/** Keyframes taking a Dock item from taking no space at all to its natural size (or back). */
function dockItemFrames(item: HTMLElement): Keyframe[] {
  const style = getComputedStyle(item);
  return [
    { width: "0px", minWidth: "0px", marginLeft: `${-dockGap(item)}px`, marginRight: "0px", opacity: 0 },
    {
      width: `${item.getBoundingClientRect().width}px`,
      minWidth: "0px",
      marginLeft: style.marginLeft,
      marginRight: style.marginRight,
      opacity: style.opacity,
    },
  ];
}

/**
 * Opens a just-added minimized-window slot like macOS: the Dock smoothly widens to make room (with the
 * separator, if this is the first minimized window) instead of jumping. Call it after the slot has
 * rendered but before the browser paints (a layout effect), so the slot never shows at full width first.
 */
export function openDockSlot(app: AppId): void {
  const slot = dockSlot(app);
  const item = dockSlotItem(app);
  if (!slot || !item) return;
  landingRects.set(app, slot.getBoundingClientRect()); // the layout is final right now: remember it
  if (prefersReducedMotion()) return;

  const timing = { duration: SLOT_OPEN_MS, easing: EASE_OUT };
  const divider = dockDivider();
  // Measure everything before starting any animation (each one changes the layout).
  const itemFrames = dockItemFrames(item);
  const dividerFrames = divider && document.querySelectorAll("[data-dock-slot]").length === 1 ? dockItemFrames(divider) : null;
  item.animate(itemFrames, timing);
  if (divider && dividerFrames) divider.animate(dividerFrames, timing);
}

/**
 * Closes a restored window's slot: the Dock narrows smoothly back, and the separator goes with the last
 * slot. Resolves when it's done; the slot stays collapsed until React removes it.
 */
export function closeDockSlot(app: AppId, delay = 0): Promise<void> {
  const item = dockSlotItem(app);
  if (!item || prefersReducedMotion()) return Promise.resolve();

  const timing: KeyframeAnimationOptions = { duration: SLOT_CLOSE_MS, delay, easing: EASE_IN_OUT, fill: "forwards" };
  const divider = dockDivider();
  const itemFrames = dockItemFrames(item).reverse();
  const dividerFrames = divider && document.querySelectorAll("[data-dock-slot]").length === 1 ? dockItemFrames(divider).reverse() : null;
  if (divider && dividerFrames) void run(divider.animate(dividerFrames, timing));
  return run(item.animate(itemFrames, timing));
}

/**
 * Stops any slot animation for this app (e.g. it's minimized again while its slot was closing), so
 * the slot is back at full size and a valid target.
 */
export function settleDockSlot(app: AppId): void {
  dockSlotItem(app)?.getAnimations().forEach((animation) => animation.cancel());
  dockDivider()?.getAnimations().forEach((animation) => animation.cancel());
}

/**
 * Resolves after the browser has laid out the next frame (so a just-rendered Dock slot has its final
 * position). Falls back to a timer because background tabs don't run animation frames.
 */
export function afterNextLayout(): Promise<void> {
  return new Promise((resolve) => {
    const fallback = setTimeout(resolve, 60);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        clearTimeout(fallback);
        resolve();
      }),
    );
  });
}

/** Extra time allowed past an animation's duration before we stop waiting for it. */
const SAFETY_MARGIN_MS = 120;

/**
 * Resolves when the animation finishes, or shortly after its duration at the latest. Browsers don't
 * resolve `animation.finished` while a tab is in the background, so without the timeout a window
 * minimized just before switching tabs would never actually minimize.
 */
async function run(animation: Animation): Promise<void> {
  const timing = animation.effect?.getComputedTiming();
  const duration = (Number(timing?.duration) || 0) + (Number(timing?.delay) || 0);
  await Promise.race([
    animation.finished.catch(() => undefined), // cancelled (e.g. unmounted mid-animation): fine
    new Promise<void>((resolve) => setTimeout(resolve, duration + SAFETY_MARGIN_MS)),
  ]);
}

/** New window: grows slightly from 94% and fades in. */
export function animateOpen(element: HTMLElement, bounds: Bounds): Promise<void> {
  if (prefersReducedMotion()) return Promise.resolve();
  const at = translate(bounds.x, bounds.y);
  return run(
    element.animate(
      [
        { transform: `${at} scale(0.94)`, opacity: 0 },
        { transform: `${at} scale(1)`, opacity: 1 },
      ],
      { duration: 220, easing: EASE_OUT },
    ),
  );
}

/**
 * Zoom (maximize / un-maximize, or switching to the full-screen phone layout): the window glides and
 * resizes from its old frame to its new one, and its corners square off (or round back) as it goes.
 */
export function animateZoom(element: HTMLElement, from: Bounds, to: Bounds, toFullscreen: boolean): Promise<void> {
  if (prefersReducedMotion()) return Promise.resolve();
  const rounded = theme.radius.window;
  const frame = (bounds: Bounds, radius: string): Keyframe => ({
    transform: translate(bounds.x, bounds.y),
    width: `${bounds.width}px`,
    height: `${bounds.height}px`,
    borderRadius: radius,
  });
  return run(
    element.animate(
      [frame(from, toFullscreen ? rounded : "0px"), frame(to, toFullscreen ? "0px" : rounded)],
      { duration: 300, easing: EASE_OUT },
    ),
  );
}

/** Closing window: shrinks a little and fades out. Resolve, then remove the window. */
export function animateClose(element: HTMLElement, bounds: Bounds): Promise<void> {
  if (prefersReducedMotion()) return Promise.resolve();
  const at = translate(bounds.x, bounds.y);
  return run(
    element.animate(
      [
        { transform: `${at} scale(1)`, opacity: 1 },
        { transform: `${at} scale(0.94)`, opacity: 0 },
      ],
      { duration: 160, easing: EASE_IN, fill: "forwards" },
    ),
  );
}

/**
 * Where a minimized window ends up: scaled to fit the slot (less the thumbnail's inset), centred:
 * exactly where and how big the Dock thumbnail draws it, so the hand-over between the two is seamless.
 */
function landing(bounds: Bounds, slot: DOMRect) {
  const available = slot.width * (1 - THUMBNAIL_INSET * 2);
  const scale = Math.min(available / bounds.width, available / bounds.height);
  return {
    scale,
    endX: slot.left + (slot.width - bounds.width * scale) / 2,
    endY: slot.top + (slot.height - bounds.height * scale) / 2,
  };
}

/** The Scale effect: the window simply shrinks straight into its slot, keeping its shape. */
function scaleFrames(bounds: Bounds, slot: DOMRect): Keyframe[] {
  const { scale, endX, endY } = landing(bounds, slot);
  return [
    { offset: 0, transform: `${translate(bounds.x, bounds.y)} scale(1)`, opacity: 1 },
    { offset: 1, transform: `${translate(endX, endY)} scale(${scale})`, opacity: 0.85 },
  ];
}

/**
 * The Genie effect, approximated with a transform plus an animated clip-path:
 *
 *   1. The window's bottom edge pinches into a funnel pointing at its Dock slot, while the top stays wide
 *      (the clip-path turns the rectangle into a trapezoid).
 *   2. The funnelled window slides down and shrinks into the slot, ending exactly on the slot's thumbnail
 *      (same aspect ratio as the window, centred in the slot).
 *
 * Returned in "minimize" order; restore plays the same frames backwards.
 */
function genieFrames(bounds: Bounds, slot: DOMRect): Keyframe[] {
  const { scale, endX, endY } = landing(bounds, slot);

  // Where the funnel points, as a percentage across the window (kept inside the window's width).
  const slotCenter = slot.left + slot.width / 2;
  const aim = Math.min(92, Math.max(8, ((slotCenter - bounds.x) / bounds.width) * 100));
  const neck = Math.max(4, (slot.width / bounds.width) * 50); // half-width of the funnel's bottom, in %

  const rectangle = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
  const funnel = `polygon(0% 0%, 100% 0%, ${aim + neck}% 100%, ${aim - neck}% 100%)`;
  const narrowFunnel = `polygon(${aim - neck * 2}% 0%, ${aim + neck * 2}% 0%, ${aim + neck}% 100%, ${aim - neck}% 100%)`;

  const dropY = bounds.y + (endY - bounds.y) * 0.3;

  return [
    { offset: 0, transform: `${translate(bounds.x, bounds.y)} scale(1, 1)`, clipPath: rectangle, opacity: 1 },
    { offset: 0.35, transform: `${translate(bounds.x, dropY)} scale(1, 0.92)`, clipPath: funnel, opacity: 1 },
    {
      offset: 0.8,
      transform: `${translate(endX, endY)} scale(${scale}, ${scale * 1.15})`,
      clipPath: narrowFunnel,
      opacity: 0.9,
    },
    { offset: 1, transform: `${translate(endX, endY)} scale(${scale}, ${scale})`, clipPath: rectangle, opacity: 0.85 },
  ];
}

const frames = (effect: MinimizeEffect, bounds: Bounds, slot: DOMRect) =>
  effect === "scale" ? scaleFrames(bounds, slot) : genieFrames(bounds, slot);

const SCALE_MS = 320;
const MINIMIZE_MS = 520; // macOS's genie is a touch slower than other window motion
const RESTORE_MS = 460;

/**
 * Minimize: pour the window into its Dock slot (Genie) or shrink it there (Scale). The slot's thumbnail fades in over the last stretch,
 * while the shrunken window settles onto it, so it is already there the moment the window hides.
 */
export function animateMinimize(
  element: HTMLElement,
  bounds: Bounds,
  slot: DOMRect | null,
  thumbnail: HTMLElement | null,
  effect: MinimizeEffect = "genie",
): Promise<void> {
  if (prefersReducedMotion() || !slot) return Promise.resolve();
  thumbnail?.getAnimations().forEach((animation) => animation.cancel());
  const duration = effect === "scale" ? SCALE_MS : MINIMIZE_MS;
  thumbnail?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.72 }, { opacity: 1 }], { duration, fill: "forwards" });
  return run(element.animate(frames(effect, bounds, slot), { duration, easing: EASE_IN_OUT, fill: "forwards" }));
}

/**
 * Restore: the minimize animation played backwards, the window rising out of its Dock slot. The thumbnail stays
 * until the window has started covering it, then fades as the window pulls away.
 */
export function animateRestore(
  element: HTMLElement,
  bounds: Bounds,
  slot: DOMRect | null,
  thumbnail: HTMLElement | null,
  effect: MinimizeEffect = "genie",
): Promise<void> {
  if (prefersReducedMotion() || !slot) return Promise.resolve();
  thumbnail?.getAnimations().forEach((animation) => animation.cancel());
  const duration = effect === "scale" ? SCALE_MS : RESTORE_MS;
  thumbnail?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.12 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], {
    duration,
    fill: "forwards",
  });
  const reversed = frames(effect, bounds, slot)
    .map((frame) => ({ ...frame, offset: 1 - Number(frame.offset) }))
    .reverse();
  return run(element.animate(reversed, { duration, easing: EASE_IN_OUT }));
}

/** When, during a restore, the Dock starts closing the emptied slot (once the window is clear of it). */
export const SLOT_CLOSE_DELAY_MS = RESTORE_MS * 0.4;

/** Dock icon "bounce" when an app opens (macOS: "Animate opening applications"). */
export function animateDockBounce(icon: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const height = icon.getBoundingClientRect().height;
  icon.animate(
    [
      { transform: "translateY(0)" },
      { transform: `translateY(-${height * 0.55}px)`, offset: 0.22 },
      { transform: "translateY(0)", offset: 0.46 },
      { transform: `translateY(-${height * 0.28}px)`, offset: 0.66 },
      { transform: "translateY(0)", offset: 0.86 },
      { transform: "translateY(0)" },
    ],
    { duration: 950, easing: "ease-in-out" },
  );
}
