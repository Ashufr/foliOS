"use client";

import styled from "@emotion/styled";
import { useEffect, useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { theme } from "@/styles/theme";

import { useLatest } from "../hooks/useLatest";
import { usePointerDrag, type DragDelta } from "../hooks/usePointerDrag";
import { useViewport } from "../hooks/useViewport";
import {
  afterNextLayout,
  animateClose,
  animateMinimize,
  animateOpen,
  animateRestore,
  animateZoom,
  closeDockSlot,
  dockLandingRect,
  dockTargetRect,
  dockThumbnail,
  settleDockSlot,
  SLOT_CLOSE_DELAY_MS,
} from "../motion/windowMotion";
import { getApp } from "../registry";
import { getPreferences } from "../settings/preferences";
import { useFocusedApp, useOsActions, useStackIndex, useWindow } from "../state/hooks";
import { clampBounds, workArea } from "../state/layout";
import type { AppId, Bounds } from "../types";
import { TrafficLights } from "./TrafficLights";

type Props = {
  app: AppId;
  children: ReactNode;
};

type ResizeEdge = "right" | "bottom" | "corner";

/**
 * A macOS-style window: traffic lights, centred title, soft shadow, and macOS motion (open, close,
 * minimize into the Dock, restore from it). Position and size live in the OS store. While dragging or
 * resizing, the window updates through direct style writes (no React re-render per frame) and the
 * final bounds are committed once on release. In the compact (phone) layout windows are full-screen.
 */
export function Window({ app, children }: Props) {
  const definition = getApp(app);
  const windowState = useWindow(app);
  const stackIndex = useStackIndex(app);
  const focused = useFocusedApp() === app;
  const viewport = useViewport();
  const os = useOsActions();
  const titleId = useId();
  const frameRef = useRef<HTMLElement>(null);
  const busy = useRef(false); // an exit animation is running: ignore repeated clicks
  const wasMinimized = useRef(windowState?.minimized ?? false);

  const fullscreen = viewport.compact || (windowState?.maximized ?? false);
  const bounds: Bounds = fullscreen ? workArea(viewport) : (windowState?.bounds ?? workArea(viewport));
  const minimized = windowState?.minimized ?? false;

  // Open: grow in, and move keyboard focus into the window so keyboards and screen readers follow.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.focus({ preventScroll: true });
    void animateOpen(frame, bounds);
    // Runs once per window mount; later bound changes are not "opening".
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Zoom / full screen: glide from the previous frame to the new one instead of jumping. The frame
  // before the change is remembered by the effect below, which runs after this one on every render.
  const lastBounds = useRef(bounds);
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const from = lastBounds.current;
    const unchanged =
      from.x === bounds.x && from.y === bounds.y && from.width === bounds.width && from.height === bounds.height;
    if (frame && !minimized && !unchanged) void animateZoom(frame, from, bounds, fullscreen);
    // Only zooming animates; drags and resizes already move the window live.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullscreen]);
  useLayoutEffect(() => {
    lastBounds.current = bounds;
  });

  // Restore from the Dock: rise out of the Dock slot (the genie backwards) while the Dock closes the
  // emptied slot behind it, then give the slot up.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (wasMinimized.current && !minimized && frame) {
      frame.focus({ preventScroll: true });
      void Promise.all([
        animateRestore(frame, bounds, dockTargetRect(app), dockThumbnail(app), getPreferences().minimizeEffect),
        closeDockSlot(app, SLOT_CLOSE_DELAY_MS),
      ]).then(() => os.undockWindow(app));
    }
    wasMinimized.current = minimized;
    // Only the minimized flag matters here; bounds are read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minimized, app]);

  const exit = async (animation: (frame: HTMLElement) => Promise<void>, commit: () => void) => {
    const frame = frameRef.current;
    if (busy.current || !frame) return;
    busy.current = true;
    await animation(frame);
    // Apply the hide (or removal) to the DOM right now, not on React's next render: the animation's
    // final frame is cleared next, and a frame painted in between would flash the window back in place.
    flushSync(commit);
    // Clear the finished animation's final frame, so a restored window renders at its real position.
    frame.getAnimations().forEach((running) => running.cancel());
    busy.current = false;
  };

  const close = () => exit((frame) => animateClose(frame, bounds), () => os.commitClose(app));

  /**
   * macOS minimize: the window gets its own slot on the right of the Dock (the Dock widens smoothly
   * to make room) and pours into it with the genie effect while it opens, then hides; by then the
   * slot's live thumbnail has faded in under it.
   */
  const minimize = () =>
    exit(
      async (frame) => {
        const { minimizeEffect, minimizeIntoAppIcon } = getPreferences();
        if (minimizeIntoAppIcon) {
          // "Minimize windows into application icon": no slot of its own; it goes into the app's icon.
          await animateMinimize(frame, bounds, dockTargetRect(app), null, minimizeEffect);
          return;
        }
        settleDockSlot(app); // minimized again while its old slot was still closing: reopen it fully
        os.dockWindow(app);
        await afterNextLayout(); // let the slot render so the animation knows where to go
        await animateMinimize(frame, bounds, dockLandingRect(app), dockThumbnail(app), minimizeEffect);
      },
      () => os.commitMinimize(app),
    );

  // Let the Dock, menu bar and Sherdil trigger this window's animated close/minimize.
  const controller = useLatest({ close, minimize });
  useEffect(
    () =>
      os.registerWindow(app, {
        close: () => void controller.current.close(),
        minimize: () => void controller.current.minimize(),
      }),
    [os, app, controller],
  );

  const applyPreview = (next: Bounds) => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.style.transform = `translate3d(${next.x}px, ${next.y}px, 0)`;
    frame.style.width = `${next.width}px`;
    frame.style.height = `${next.height}px`;
  };

  const moved = ({ dx, dy }: DragDelta): Bounds =>
    clampBounds({ ...bounds, x: bounds.x + dx, y: bounds.y + dy }, viewport);

  const resized = (edge: ResizeEdge, { dx, dy }: DragDelta): Bounds => ({
    ...bounds,
    width: edge === "bottom" ? bounds.width : Math.max(definition.minSize.width, bounds.width + dx),
    height: edge === "right" ? bounds.height : Math.max(definition.minSize.height, bounds.height + dy),
  });

  const drag = usePointerDrag({
    disabled: fullscreen,
    onMove: (delta) => applyPreview(moved(delta)),
    onEnd: (delta) => os.setBounds(app, moved(delta)),
  });
  const resizeRight = usePointerDrag({
    disabled: fullscreen,
    onMove: (delta) => applyPreview(resized("right", delta)),
    onEnd: (delta) => os.setBounds(app, resized("right", delta)),
  });
  const resizeBottom = usePointerDrag({
    disabled: fullscreen,
    onMove: (delta) => applyPreview(resized("bottom", delta)),
    onEnd: (delta) => os.setBounds(app, resized("bottom", delta)),
  });
  const resizeCorner = usePointerDrag({
    disabled: fullscreen,
    onMove: (delta) => applyPreview(resized("corner", delta)),
    onEnd: (delta) => os.setBounds(app, resized("corner", delta)),
  });

  if (!windowState) return null;

  // "Double-click a window's title bar to" (Settings > Desktop & Dock).
  const onTitleBarDoubleClick = () => {
    const action = getPreferences().titleBarDoubleClick;
    if (action === "minimize") void minimize();
    else if (action === "zoom" && !viewport.compact) os.toggleMaximize(app);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      void close();
    }
  };

  return (
    <Frame
      ref={frameRef}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      hidden={minimized}
      data-focused={focused}
      data-fullscreen={fullscreen}
      data-chrome={definition.chrome ?? "titled"}
      onPointerDownCapture={() => os.focus(app)}
      onFocusCapture={() => os.focus(app)}
      onKeyDown={onKeyDown}
      style={{
        transform: `translate3d(${bounds.x}px, ${bounds.y}px, 0)`,
        width: bounds.width,
        height: bounds.height,
        zIndex: theme.z.windowBase + Math.max(0, stackIndex),
      }}
    >
      <TitleBar {...drag} onDoubleClick={onTitleBarDoubleClick}>
        <TrafficLights
          active={focused}
          title={definition.title}
          maximized={windowState.maximized}
          canZoom={!viewport.compact}
          onClose={() => void close()}
          onMinimize={() => void minimize()}
          onZoom={() => os.toggleMaximize(app)}
        />
        {/* Unified windows draw their own visible title; this one stays for screen readers. */}
        <Title id={titleId}>{definition.title}</Title>
      </TitleBar>

      <Body>{children}</Body>

      {!fullscreen && (
        <>
          <ResizeEdgeRight aria-hidden {...resizeRight} />
          <ResizeEdgeBottom aria-hidden {...resizeBottom} />
          <ResizeCorner aria-hidden {...resizeCorner} />
        </>
      )}
    </Frame>
  );
}

const Frame = styled.section`
  position: fixed;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 0.5px solid ${({ theme }) => theme.color.windowEdge};
  border-radius: ${({ theme }) => theme.radius.window};
  background: ${({ theme }) => theme.color.window};
  box-shadow: ${({ theme }) => theme.shadow.window};
  transform-origin: top left;
  outline: none;
  transition: box-shadow ${({ theme }) => theme.motion.normal};

  &[hidden] {
    display: none;
  }
  &[data-focused="true"] {
    box-shadow: ${({ theme }) => theme.shadow.windowFocused};
  }
  &[data-fullscreen="true"] {
    border-radius: 0;
    border-width: 0;
  }
`;

const TitleBar = styled.header`
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  height: ${({ theme }) => theme.layout.titleBarHeight}px;
  padding: 0 14px;
  border-bottom: 0.5px solid ${({ theme }) => theme.color.border};
  background: ${({ theme }) => theme.color.window};
  touch-action: none;
  user-select: none;

  /*
   * Unified (System Settings style): a transparent bar laid over the top of the content, as tall as
   * the toolbar, still draggable. The traffic lights sit inside the app's floating sidebar.
   */
  section[data-chrome="unified"] > & {
    position: absolute;
    inset: 0 0 auto;
    z-index: 1;
    height: ${({ theme }) => theme.layout.unifiedToolbarHeight}px;
    padding: 0 20px;
    border-bottom: 0;
    background: transparent;
  }
`;

/* Centred across the whole bar (not just the space after the buttons), like macOS. */
const Title = styled.h2`
  position: absolute;
  left: 50%;
  max-width: calc(100% - 180px);
  margin: 0;
  overflow: hidden;
  translate: -50% 0;
  font-size: ${({ theme }) => theme.fontSize.md};
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: ${({ theme }) => theme.color.text};
  pointer-events: none;

  section[data-focused="false"] & {
    color: ${({ theme }) => theme.color.textMuted};
  }
  /* Unified windows show the title in their own toolbar; keep this one for assistive tech only. */
  section[data-chrome="unified"] & {
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }
`;

const Body = styled.div`
  flex: 1;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
`;

const ResizeEdgeRight = styled.div`
  position: absolute;
  top: 12px;
  right: 0;
  bottom: 12px;
  width: 6px;
  cursor: ew-resize;
  touch-action: none;
`;

const ResizeEdgeBottom = styled.div`
  position: absolute;
  right: 12px;
  bottom: 0;
  left: 12px;
  height: 6px;
  cursor: ns-resize;
  touch-action: none;
`;

const ResizeCorner = styled.div`
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  cursor: nwse-resize;
  touch-action: none;
`;
