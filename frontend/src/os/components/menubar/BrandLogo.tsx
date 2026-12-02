"use client";

import styled from "@emotion/styled";

import { useImageFallback } from "../../hooks/useImageFallback";

/** Path of the foliOS logo shown where macOS puts its system logo (an SVG, ideally single-colour). */
export const BRAND_LOGO_SRC = "/os/brand/folios-logo.svg";

/**
 * The foliOS logo at the left of the menu bar. Falls back to a simple mark until the logo file exists.
 * (Apple's logo is a trademark, so foliOS uses its own brand here.)
 */
export function BrandLogo() {
  const { failed, imageProps } = useImageFallback();
  if (failed) return <Mark aria-hidden>✦</Mark>;
  return <Logo src={BRAND_LOGO_SRC} alt="" width={16} height={16} {...imageProps} />;
}

const Logo = styled.img`
  display: block;
  width: 15px;
  height: 15px;
`;

const Mark = styled.span`
  font-size: 14px;
  line-height: 1;
`;
