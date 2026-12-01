"use client";

import styled from "@emotion/styled";

import { useImageFallback } from "../hooks/useImageFallback";
import type { AppDefinition } from "../types";

type Props = {
  app: Pick<AppDefinition, "icon" | "glyph" | "tint">;
  /** Edge length in pixels, or "fill" to grow with the parent (the Dock's magnified buttons). */
  size?: number | "fill";
};

/**
 * An app's icon. Shows the real artwork (public/os/icons/…) once it loads; until then, or if the file
 * doesn't exist yet, a tinted rounded square with the app's glyph stands in, in the same shape and size.
 */
export function AppIcon({ app, size = 48 }: Props) {
  const { failed, imageProps } = useImageFallback();
  const fill = size === "fill";

  return (
    <Frame style={fill ? { width: "100%", height: "100%" } : { width: size, height: size }} aria-hidden>
      {/* The glyph scales with the icon through container query units, so it also works in "fill" mode. */}
      <Fallback style={{ background: app.tint }}>{app.glyph}</Fallback>
      {!failed && (
        // Plain <img>: icons are small, already optimised, and must not wait for an image service.
        <Artwork src={app.icon} alt="" draggable={false} {...imageProps} />
      )}
    </Frame>
  );
}

const Frame = styled.span`
  position: relative;
  display: inline-block;
  flex: none;
  container-type: size;
  user-select: none;
  /* Soft drop shadow under the icon, as macOS draws beneath Dock and desktop icons. */
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.22));
`;

/*
 * Matches Apple's icon template: an 824px rounded square centred on a 1024px canvas (≈9.8% margin),
 * with ~22.4% corner radius, so the fallback lines up with real artwork made from the template.
 */
const Fallback = styled.span`
  position: absolute;
  inset: 9.8%;
  display: grid;
  place-items: center;
  border-radius: 22.4%;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
  font-size: 45cqw;
  line-height: 1;
`;

const Artwork = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
`;
