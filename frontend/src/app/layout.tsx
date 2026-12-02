import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import localFont from "next/font/local";
import Script from "next/script";

import { bootScript } from "@/os/wallpapers/boot";
import { WALLPAPER_ORIGIN } from "@/os/wallpapers/wallpapers";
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

/** Bolle Roteid (Fype Co.), the display face of the welcome greeting on the desktop. */
const display = localFont({
  src: "./fonts/bolle-roteid.otf",
  variable: "--font-display",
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
 * Runs before the first paint: applies the saved theme (so a dark-mode visitor never sees a white flash)
 * and starts loading the visitor's wallpaper. Tiny and dependency-free on purpose; it runs before React.
 */
const boot = bootScript();

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${mono.variable} ${display.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Open the connection to the image host while the HTML is still arriving. */}
        <link rel="preconnect" href={WALLPAPER_ORIGIN} />
        {/* beforeInteractive: inlined into the server HTML and run before the page paints. */}
        <Script id="folios-boot" strategy="beforeInteractive">
          {boot}
        </Script>
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
