import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted from @fontsource packages so fonts are preloaded and get
// size-adjusted fallbacks (no layout shift). Exposed as CSS variables that
// design-system/ielts-quest/tokens.css maps to --font-pixel / --font-body.
const pressStart = localFont({
  src: "../node_modules/@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-press-start",
  fallback: ["ui-monospace", "monospace"],
  adjustFontFallback: false,
});

const nunitoSans = localFont({
  src: [
    { path: "../node_modules/@fontsource/nunito-sans/files/nunito-sans-latin-400-normal.woff2", weight: "400" },
    { path: "../node_modules/@fontsource/nunito-sans/files/nunito-sans-latin-600-normal.woff2", weight: "600" },
    { path: "../node_modules/@fontsource/nunito-sans/files/nunito-sans-latin-700-normal.woff2", weight: "700" },
    { path: "../node_modules/@fontsource/nunito-sans/files/nunito-sans-latin-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-nunito-sans",
  fallback: ["system-ui", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  title: {
    default: "IELTS Quest",
    template: "%s · IELTS Quest",
  },
  description:
    "Level up your IELTS skills in a 16-bit pixel-art adventure: reading, listening, writing and speaking quests with XP and rewards.",
};

export const viewport: Viewport = {
  themeColor: "#f2f7f8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${pressStart.variable} ${nunitoSans.variable}`}>
      <body>
        <a className="skip-link" href="#content">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
