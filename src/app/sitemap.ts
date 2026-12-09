import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config";
import { tools } from "@/tools/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/this-week`, changeFrequency: "weekly", priority: 0.7 },
    ...tools
      .filter((t) => t.status === "ready" && !t.externalUrl)
      .map((t) => ({ url: `${SITE_URL}/tools/${t.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
