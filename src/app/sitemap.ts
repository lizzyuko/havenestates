import type { MetadataRoute } from "next";
import { SEED_PROPERTIES } from "@/data/properties";
import { SITE } from "@/data/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "properties/", "about/", "contact/"].map((path) => ({
    url: `${SITE.url}/${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));
  const listings = SEED_PROPERTIES.map((p) => ({
    url: `${SITE.url}/properties/${p.slug}/`,
    lastModified: p.dateAdded,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [...pages, ...listings];
}
