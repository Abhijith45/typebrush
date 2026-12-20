import { RETAINED_V1_ROUTES, SITE_URL } from "@/lib/siteConfig";

export const dynamic = "force-static";

export default function sitemap() {
  return RETAINED_V1_ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
