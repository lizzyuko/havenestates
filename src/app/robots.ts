import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/saved/", "/styleguide/"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
