import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import Script from "next/script";

import { THEME_STORAGE_KEY } from "@/os/theme/constants";
import "./globals.css";
import { Providers } from "./providers";

// Apple devices render SF Pro through the system font stack (see styles/theme.ts); everyone else gets
// Inter, the closest freely licensed match. SF Pro itself can't be self-hosted (Apple's licence).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Harashish Chaine · foliOS",
  description:
    "Portfolio of Harashish (Ashu) Chaine, software engineer, built as a tiny operating system. Ask Sherdil, the resident nervous dog, anything about him.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfd" },
    { media: "(prefers-color-scheme: dark)", color: "#15151b" },
  ],
};

/**
 * Applies the saved theme before the first paint so a dark-mode visitor never sees a white flash.
 * Kept tiny and dependency-free on purpose; it runs before React.
 */
const themeBootScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* beforeInteractive: inlined into the server HTML and run before the page paints. */}
        <Script id="folios-theme-boot" strategy="beforeInteractive">
          {themeBootScript}
        </Script>
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
