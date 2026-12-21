import { Noto_Sans_Devanagari } from "next/font/google";

/**
 * Scoped Devanagari webfont (SIL OFL).
 * Import ONLY inside Hindi components/routes so English routes stay lean.
 */
export const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-devanagari"
});
