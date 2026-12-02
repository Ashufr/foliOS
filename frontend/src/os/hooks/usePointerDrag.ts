"use client";

import { useCallback, useRef, type PointerEvent } from "react";

import { useLatest } from "./useLatest";

export type DragDelta = { dx: number; dy: number };

type Options = {
  /** Called on every pointer move while dragging, with the distance from the start point. */
  onMove: (delta: DragDelta) => void;
  /** Called once when the drag ends (pointer up or cancelled), with the final distance. */
  onEnd: (delta: DragDelta) => void;
  disabled?: boolean;
};

/**
 * Pointer-based dragging (mouse, touch and pen) with pointer capture, so the drag keeps tracking
 * even when the pointer leaves the element. Spread the returned handlers onto the drag handle.
 */
export function usePointerDrag({ onMove, onEnd, disabled = false }: Options) {
  const start = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const handlers = useLatest({ onMove, onEnd });

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (disabled || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    },
    [disabled],
  );

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const origin = start.current;
      if (!origin || origin.pointerId !== event.pointerId) return;
      handlers.current.onMove({ dx: event.clientX - origin.x, dy: event.clientY - origin.y });
    },
    [handlers],
  );

  const finish = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const origin = start.current;
      if (!origin || origin.pointerId !== event.pointerId) return;
      start.current = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      handlers.current.onEnd({ dx: event.clientX - origin.x, dy: event.clientY - origin.y });
    },
    [handlers],
  );

  return { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish };
}
