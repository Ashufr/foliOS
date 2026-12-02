"use client";

import styled from "@emotion/styled";
import { Suspense, useLayoutEffect, useRef } from "react";

import { APP_COMPONENTS } from "../appComponents";
import { THUMBNAIL_INSET } from "../motion/windowMotion";
import { getApp } from "../registry";
import type { AppId, Size } from "../types";
import { AppIcon } from "./AppIcon";

type Props = {
  app: AppId;
  itemId: string | null;
  /** The window's real size; the thumbnail is this, scaled down to fit the slot. */
  windowSize: Size;
};

/** Breathing room inside the slot; shared with the genie so the window lands exactly on the thumbnail. */
const INSET = THUMBNAIL_INSET;

/**
 * A minimized window as it appears in the Dock: a live, scaled-down copy of the window (title bar and
 * the app's actual content), with the app's icon badged in the corner, like macOS. The copy is inert
 * (not clickable, not focusable) and hidden from screen readers; the Dock slot button carries the label.
 *
 * The slot can grow (Dock magnification), so the scale is recomputed with a ResizeObserver and written
 * straight to the DOM: magnifying never re-renders the app content.
 */
export function WindowThumbnail({ app, itemId, windowSize }: Props) {
  const definition = getApp(app);
  const AppContent = APP_COMPONENTS[app];
  const slotRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    const canvas = canvasRef.current;
    if (!slot || !canvas) return;

    const fit = () => {
      const available = slot.clientWidth * (1 - INSET * 2);
      const scale = Math.min(available / windowSize.width, available / windowSize.height);
      canvas.style.setProperty("transform", `translate(-50%, -50%) scale(${scale})`);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(slot);
    return () => observer.disconnect();
  }, [windowSize.width, windowSize.height]);

  return (
    <Slot ref={slotRef} aria-hidden>
      <Canvas ref={canvasRef} inert style={{ width: windowSize.width, height: windowSize.height }}>
        <MiniTitleBar data-chrome={definition.chrome ?? "titled"}>
          <Dots>
            <i />
            <i />
            <i />
          </Dots>
          <span>{definition.title}</span>
        </MiniTitleBar>
        <MiniBody>
          <Suspense fallback={null}>
            <AppContent itemId={itemId} onSelectItem={() => undefined} />
          </Suspense>
        </MiniBody>
      </Canvas>
      <Badge>
        <AppIcon app={definition} size="fill" />
      </Badge>
    </Slot>
  );
}

const Slot = styled.span`
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
`;

/* The full-size window, scaled down around the slot's centre. */
const Canvas = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 0.5px solid ${({ theme }) => theme.color.windowEdge};
  border-radius: ${({ theme }) => theme.radius.window};
  background: ${({ theme }) => theme.color.window};
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  transform-origin: center;
  pointer-events: none;
`;

const MiniTitleBar = styled.div`
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  height: ${({ theme }) => theme.layout.titleBarHeight}px;
  border-bottom: 0.5px solid ${({ theme }) => theme.color.border};
  font-size: ${({ theme }) => theme.fontSize.md};
  font-weight: 600;
  color: ${({ theme }) => theme.color.textMuted};

  /* Unified windows (System Settings): no bar, just the lights over the content, like the real window. */
  &[data-chrome="unified"] {
    position: absolute;
    inset: 0 0 auto;
    z-index: 1;
    height: ${({ theme }) => theme.layout.unifiedToolbarHeight}px;
    border-bottom: 0;
    color: transparent;
  }
  &[data-chrome="unified"] > span:first-of-type {
    left: 20px;
  }
`;

/* Inactive (grey) traffic lights: a minimized window is never the key window. */
const Dots = styled.span`
  position: absolute;
  left: 14px;
  display: flex;
  gap: 8px;

  i {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: ${({ theme }) => theme.trafficLight.inactive};
  }
`;

const MiniBody = styled.div`
  flex: 1;
  min-height: 0;
  overflow: hidden;
`;

const Badge = styled.span`
  position: absolute;
  right: -2px;
  bottom: -2px;
  display: block;
  width: 40%;
  height: 40%;
`;
