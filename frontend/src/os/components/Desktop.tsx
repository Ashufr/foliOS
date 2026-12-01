"use client";

import styled from "@emotion/styled";

/**
 * The desktop: just the wallpaper, behind everything. Apps are launched from the Dock, the Apps
 * launcher, the menu bar or Sherdil, so the desktop stays clear like a tidy Mac.
 */
export function Desktop() {
  return <Surface aria-hidden />;
}

const Surface = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.z.desktop};
  background: ${({ theme }) => theme.color.wallpaper};
`;
