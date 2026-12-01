"use client";

import styled from "@emotion/styled";
import type { CSSProperties, ReactNode } from "react";

/**
 * macOS System Settings form controls: grouped inset sections, label-left / control-right rows with
 * hairline separators, sliders with their scale labels underneath, small switches and pop-up buttons.
 * Measurements follow the macOS 26 (Tahoe) settings window at 1x.
 */

/** A titled section: bold heading above a rounded inset group of rows. */
export function Section({ title, footer, children }: { title?: string; footer?: ReactNode; children: ReactNode }) {
  return (
    <SectionBox>
      {title && <SectionTitle>{title}</SectionTitle>}
      <Group>{children}</Group>
      {footer && <Footnote>{footer}</Footnote>}
    </SectionBox>
  );
}

export function Row({ label, children, disabled = false }: { label: ReactNode; children?: ReactNode; disabled?: boolean }) {
  return (
    <RowBox data-disabled={disabled}>
      <RowLabel>{label}</RowLabel>
      {children && <Control>{children}</Control>}
    </RowBox>
  );
}

type Mark = { label: string; /** Position along the track, 0 (left) to 1 (right). */ at: number };

/** A macOS slider: thin track filled in the accent colour up to a white capsule knob, scale labels below. */
export function Slider({
  label,
  min,
  max,
  value,
  marks,
  valueText,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  marks: Mark[];
  valueText: string;
  onChange: (value: number) => void;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <SliderBox>
      <Range
        type="range"
        aria-label={label}
        aria-valuetext={valueText}
        min={min}
        max={max}
        step={1}
        value={value}
        style={{ "--fill": `${fill}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
      <Marks aria-hidden>
        {marks.map((mark) => (
          <span key={mark.label} data-edge={mark.at === 0 ? "start" : mark.at === 1 ? "end" : undefined} style={{ left: `${mark.at * 100}%` }}>
            {mark.label}
          </span>
        ))}
      </Marks>
    </SliderBox>
  );
}

/** The small switch macOS uses in Settings rows. */
export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (next: boolean) => void }) {
  return <SwitchButton type="button" role="switch" aria-label={label} aria-checked={checked} onClick={() => onChange(!checked)} />;
}

/** A pop-up button: the current choice with the up/down chevrons, opening the system menu. */
export function PopUp<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <Select aria-label={label} value={value} onChange={(event) => onChange(event.currentTarget.value as T)}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}

const SectionBox = styled.section`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const SectionTitle = styled.h4`
  margin: 0;
  padding: 0 10px;
  font-size: 13px;
  font-weight: 700;
`;

/* Rounded inset group: a faint fill and hairline edge, rows separated by inset hairlines. */
const Group = styled.div`
  border: 0.5px solid ${({ theme }) => theme.color.border};
  border-radius: 12px;
  background: ${({ theme }) => theme.color.surfaceSunken};
`;

const RowBox = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 40px;
  padding: 7px 10px;

  /* Separators run between rows, inset to the content edges. */
  & + &::before {
    content: "";
    position: absolute;
    top: 0;
    right: 10px;
    left: 10px;
    height: 0.5px;
    background: ${({ theme }) => theme.color.border};
  }
  &[data-disabled="true"] > * {
    opacity: 0.4;
    pointer-events: none;
  }
`;

const RowLabel = styled.div`
  min-width: 0;
  font-size: 13px;
  line-height: 16px;
`;

const Control = styled.div`
  display: flex;
  flex: none;
  justify-content: flex-end;
`;

export const Footnote = styled.p`
  margin: 0;
  padding: 0 10px;
  color: ${({ theme }) => theme.color.textMuted};
  font-size: 11px;
  line-height: 14px;
`;

const SliderBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 220px;
  padding-top: 4px;
`;

const Range = styled.input`
  width: 100%;
  height: 18px;
  margin: 0;
  background: transparent;
  appearance: none;
  -webkit-appearance: none;
  cursor: default;

  --track: rgba(120, 120, 128, 0.24);
  --track-fill: ${({ theme }) => theme.color.selection};

  &::-webkit-slider-runnable-track {
    height: 4px;
    border-radius: 2px;
    background: linear-gradient(to right, var(--track-fill) var(--fill), var(--track) var(--fill));
  }
  &::-moz-range-track {
    height: 4px;
    border-radius: 2px;
    background: var(--track);
  }
  &::-moz-range-progress {
    height: 4px;
    border-radius: 2px;
    background: var(--track-fill);
  }
  /* Tahoe's knob: a white capsule, wider than tall. */
  &::-webkit-slider-thumb {
    width: 22px;
    height: 14px;
    margin-top: -5px;
    border: 0.5px solid rgba(0, 0, 0, 0.12);
    border-radius: 7px;
    background: #fff;
    box-shadow: 0 0.5px 2px rgba(0, 0, 0, 0.3);
    -webkit-appearance: none;
  }
  &::-moz-range-thumb {
    width: 22px;
    height: 14px;
    border: 0.5px solid rgba(0, 0, 0, 0.12);
    border-radius: 7px;
    background: #fff;
    box-shadow: 0 0.5px 2px rgba(0, 0, 0, 0.3);
  }
  &:focus-visible {
    outline: none;
  }
  &:focus-visible::-webkit-slider-thumb {
    box-shadow: 0 0 0 3px ${({ theme }) => theme.color.focus};
  }
`;

/* Scale labels under the track, each centred on its stop (the end ones aligned to the ends). */
const Marks = styled.div`
  position: relative;
  height: 13px;
  color: ${({ theme }) => theme.color.textMuted};
  font-size: 10px;
  line-height: 13px;

  span {
    position: absolute;
    top: 0;
    translate: -50% 0;
    white-space: nowrap;
  }
  span[data-edge="start"] {
    translate: 0 0;
  }
  span[data-edge="end"] {
    translate: -100% 0;
  }
`;

const SwitchButton = styled.button`
  position: relative;
  flex: none;
  width: 32px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 9px;
  background: rgba(120, 120, 128, 0.32);
  cursor: default;
  transition: background 160ms ease;

  &::after {
    content: "";
    position: absolute;
    top: 1.5px;
    left: 1.5px;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0.5px 1.5px rgba(0, 0, 0, 0.35);
    transition: translate 160ms ease;
  }
  &[aria-checked="true"] {
    background: ${({ theme }) => theme.color.selection};
  }
  &[aria-checked="true"]::after {
    translate: 14px 0;
  }
  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.color.focus};
    outline-offset: 1px;
  }
`;

/* Borderless pop-up button with the up/down chevrons, right-aligned like macOS Settings. */
const Select = styled.select`
  max-width: 220px;
  padding: 2px 20px 2px 8px;
  border: 0;
  border-radius: 6px;
  background-color: transparent;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='12' viewBox='0 0 8 12' fill='none' stroke='%23888' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1.5 4.5 4 2l2.5 2.5M1.5 7.5 4 10l2.5-2.5'/%3E%3C/svg%3E");
  background-position: right 6px center;
  background-repeat: no-repeat;
  color: ${({ theme }) => theme.color.text};
  font: inherit;
  font-size: 13px;
  text-align: right;
  text-align-last: right;
  appearance: none;
  -webkit-appearance: none;
  cursor: default;

  &:hover {
    background-color: rgba(120, 120, 128, 0.14);
  }
  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.color.focus};
    outline-offset: 0;
  }
`;
