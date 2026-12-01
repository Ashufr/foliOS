"use client";

import { ThemeProvider } from "@emotion/react";
import type { ReactNode } from "react";

import { EmotionRegistry } from "@/styles/EmotionRegistry";
import { GlobalStyles } from "@/styles/GlobalStyles";
import { theme } from "@/styles/theme";

/** Client-side providers for the whole app: Emotion's SSR cache, design tokens and global styles. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <EmotionRegistry>
      <ThemeProvider theme={theme}>
        <GlobalStyles />
        {children}
      </ThemeProvider>
    </EmotionRegistry>
  );
}
