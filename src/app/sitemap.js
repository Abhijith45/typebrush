import { ALL_INDEXABLE_ROUTES, SITE_URL } from "@/lib/siteConfig";

export const dynamic = "force-static";

export default function sitemap() {
  return ALL_INDEXABLE_ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : route === "/exam" || route === "/hindi-typing-test" ? 0.9 : 0.8,
  }));
}
