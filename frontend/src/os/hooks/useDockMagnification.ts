"use client";

import { useCallback, useRef, type PointerEvent } from "react";

import { prefersReducedMotion } from "../motion/windowMotion";
import { getPreferences } from "../settings/preferences";

/** How far from the pointer magnification reaches, in resting icons: about two and a half either side. */
const RANGE_IN_ICONS = 2.6;

/**
 * macOS Dock magnification. Icons near the pointer grow along a cosine curve (largest under the
 * pointer, easing to normal size ~2.5 icons away), and growing icons push their neighbours apart.
 * Sizes come from the visitor's Dock settings, read on each move so changes apply immediately.
 *
 * Distances are measured against each icon's resting centre (captured when the pointer enters), so
 * the effect doesn't feed back on itself as icons grow. Sizes are written straight to the DOM on each
 * pointer move: no React re-renders while magnifying.
 */
export function useDockMagnification() {
  const items = useRef(new Map<string, HTMLElement>());
  const restCenters = useRef<Map<string, number> | null>(null);

  const register = useCallback(
    (id: string) => (element: HTMLElement | null) => {
      if (element) items.current.set(id, element);
      else items.current.delete(id);
      restCenters.current = null; // the Dock's contents changed (a slot came or went): re-measure
    },
    [],
  );

  const onPointerMove = useCallback((event: PointerEvent<HTMLElement>) => {
    const { dockMagnification, dockIconSize: base, dockMagnifiedSize: max } = getPreferences();
    const enabled =
      dockMagnification &&
      max > base &&
      !prefersReducedMotion() &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (event.pointerType !== "mouse" || !enabled) return;

    if (!restCenters.current) {
      restCenters.current = new Map();
      for (const [id, element] of items.current) {
        const rect = element.getBoundingClientRect();
        restCenters.current.set(id, rect.left + rect.width / 2);
      }
    }

    const range = base * RANGE_IN_ICONS;
    for (const [id, element] of items.current) {
      const center = restCenters.current.get(id) ?? 0;
      const distance = Math.abs(event.clientX - center);
      const influence = distance >= range ? 0 : (Math.cos((Math.PI * distance) / range) + 1) / 2;
      const size = `${base + (max - base) * influence}px`;
      element.setAttribute("data-magnifying", "true");
      element.style.setProperty("width", size);
      element.style.setProperty("height", size);
    }
  }, []);

  const onPointerLeave = useCallback(() => {
    restCenters.current = null;
    for (const element of items.current.values()) {
      element.removeAttribute("data-magnifying"); // re-enables the size transition: icons ease back down
      element.style.removeProperty("width");
      element.style.removeProperty("height");
    }
  }, []);

  return { register, onPointerMove, onPointerLeave };
}
