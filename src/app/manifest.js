import { SITE_LOGO_ICONS } from "@/lib/siteConfig";

export const dynamic = "force-static";

export default function manifest() {
  return {
    name: "TypeBrush - Online Typing Speed Test",
    short_name: "TypeBrush",
    description: "Take free online typing tests, check your WPM & accuracy, and practice with targeted drills.",
    start_url: "/",
    display: "standalone",
    background_color: "#131209",
    theme_color: "#d97855",
    icons: [
      {
        src: SITE_LOGO_ICONS[48],
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: SITE_LOGO_ICONS[180],
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: SITE_LOGO_ICONS[512],
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
