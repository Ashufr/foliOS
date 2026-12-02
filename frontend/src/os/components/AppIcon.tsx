"use client";

import styled from "@emotion/styled";

import { useImageFallback } from "../hooks/useImageFallback";
import { APP_TILES, AppArt, hasAppArt } from "../icons/appArt";
import type { AppDefinition } from "../types";

type Props = {
  app: Pick<AppDefinition, "id" | "icon" | "glyph" | "tint">;
  /** Edge length in pixels, or "fill" to grow with the parent (the Dock's magnified buttons). */
  size?: number | "fill";
};

/**
 * An app's icon: a rounded tile with the app's symbol, drawn in code (icons/appArt). Apps without a
 * drawn symbol show their glyph on their tint. An app can also point `icon` at a finished image under
 * public/, which then covers the drawn version once it loads.
 */
export function AppIcon({ app, size = 48 }: Props) {
  const { failed, imageProps } = useImageFallback();
  const fill = size === "fill";

  return (
    <Frame
      style={
        fill ? { width: "100%", height: "100%" } : { width: size, height: size }
      }
      aria-hidden
    >
      {/* The glyph scales with the icon through container query units, so it also works in "fill" mode. */}
      <Tile style={{ background: APP_TILES[app.id] ?? app.tint }}>
        {hasAppArt(app.id) ? <AppArt app={app.id} /> : app.glyph}
      </Tile>
      {app.icon && !failed && (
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
 * Apple's icon template: an 824px rounded square centred on a 1024px canvas (≈9.8% margin), with
 * ~22.4% corner radius. A gloss across the top and a hairline rim give it the Tahoe glassy edge.
 */
const Tile = styled.span`
  position: absolute;
  inset: 9.8%;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 22.4%;
  box-shadow:
    inset 0 0 0 0.5px rgba(255, 255, 255, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.5),
    inset 0 -1px 0 rgba(0, 0, 0, 0.12);
  font-size: 45cqw;
  line-height: 1;

  svg {
    position: absolute;
    inset: 0;
  }
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.22),
      rgba(255, 255, 255, 0) 48%
    );
    pointer-events: none;
  }
`;

const Artwork = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
`;
