import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/catalog";
import { SITEMAP_IDS } from "./sitemap";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/cart", "/checkout", "/api/"] }],
    sitemap: SITEMAP_IDS.map((id) => `${SITE_URL}/sitemap/${id}.xml`),
  };
}
