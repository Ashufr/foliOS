"use client";

import styled from "@emotion/styled";

type Props = {
  /** Key (focused) windows show colour; inactive windows show grey, like macOS. */
  active: boolean;
  title: string;
  maximized: boolean;
  /** Zoom is hidden on phones, where every window is full-screen. */
  canZoom: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onZoom: () => void;
};

/**
 * The close, minimize and zoom buttons. Symbols appear when the pointer is over the group (or a button
 * has keyboard focus), exactly like macOS. Pointer-down is stopped so pressing a button never starts a drag.
 */
export function TrafficLights({ active, title, maximized, canZoom, onClose, onMinimize, onZoom }: Props) {
  return (
    <Group data-active={active} onPointerDown={(event) => event.stopPropagation()}>
      <Light type="button" data-kind="close" aria-label={`Close ${title}`} onClick={onClose}>
        <svg viewBox="0 0 12 12" aria-hidden>
          <path d="M3.5 3.5l5 5M8.5 3.5l-5 5" />
        </svg>
      </Light>
      <Light type="button" data-kind="minimize" aria-label={`Minimize ${title}`} onClick={onMinimize}>
        <svg viewBox="0 0 12 12" aria-hidden>
          <path d="M3 6h6" />
        </svg>
      </Light>
      {canZoom && (
        <Light
          type="button"
          data-kind="zoom"
          aria-label={maximized ? `Restore ${title}` : `Zoom ${title}`}
          onClick={onZoom}
        >
          <svg viewBox="0 0 12 12" aria-hidden>
            {/* macOS's zoom symbol: two small triangles pointing to opposite corners. */}
            <path d="M3.6 8.4V5.1l3.3 3.3zM8.4 3.6v3.3L5.1 3.6z" data-fill />
          </svg>
        </Light>
      )}
    </Group>
  );
}

const Group = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Light = styled.button`
  display: grid;
  place-items: center;
  width: 12px;
  height: 12px;
  padding: 0;
  border: 0.5px solid transparent;
  border-radius: 50%;
  background: ${({ theme }) => theme.trafficLight.inactive};
  cursor: default;

  /* A larger invisible hit area makes the 12px dots easier to click. */
  position: relative;
  &::before {
    content: "";
    position: absolute;
    inset: -4px;
  }

  svg {
    width: 8px;
    height: 8px;
    opacity: 0;
    fill: none;
    stroke: ${({ theme }) => theme.trafficLight.glyph};
    stroke-width: 1.3;
    stroke-linecap: round;
  }
  svg [data-fill] {
    fill: ${({ theme }) => theme.trafficLight.glyph};
    stroke: none;
  }

  ${Group}[data-active="true"] &[data-kind="close"] {
    background: ${({ theme }) => theme.trafficLight.close.fill};
    border-color: ${({ theme }) => theme.trafficLight.close.edge};
  }
  ${Group}[data-active="true"] &[data-kind="minimize"] {
    background: ${({ theme }) => theme.trafficLight.minimize.fill};
    border-color: ${({ theme }) => theme.trafficLight.minimize.edge};
  }
  ${Group}[data-active="true"] &[data-kind="zoom"] {
    background: ${({ theme }) => theme.trafficLight.zoom.fill};
    border-color: ${({ theme }) => theme.trafficLight.zoom.edge};
  }

  /* Hovering the group lights up all three (even on an inactive window) and reveals the symbols. */
  ${Group}:hover &[data-kind="close"] {
    background: ${({ theme }) => theme.trafficLight.close.fill};
  }
  ${Group}:hover &[data-kind="minimize"] {
    background: ${({ theme }) => theme.trafficLight.minimize.fill};
  }
  ${Group}:hover &[data-kind="zoom"] {
    background: ${({ theme }) => theme.trafficLight.zoom.fill};
  }
  ${Group}:hover & svg,
  &:focus-visible svg {
    opacity: 1;
  }
  &:active {
    filter: brightness(0.82);
  }
  &:focus-visible {
    outline-offset: 2px;
  }
`;
