import type { CSSProperties } from "react";
import "./sherdil.css";

export type SherdilState = "idle" | "thinking" | "answering";

type Props = {
  state?: SherdilState;
  /** Rendered size in CSS pixels (frames are 192px, so up to 192 stays sharp). */
  size?: number;
  className?: string;
};

/** Sherdil the mascot. Pure CSS sprite animation; switching `state` restarts it via `key`. */
export function Sherdil({ state = "idle", size = 128, className }: Props) {
  return (
    <div
      key={state}
      className={`sherdil ${className ?? ""}`}
      data-state={state}
      role="img"
      aria-label={state === "thinking" ? "Sherdil is thinking" : "Sherdil"}
      style={{ "--sherdil-size": `${size}px` } as CSSProperties}
    />
  );
}
