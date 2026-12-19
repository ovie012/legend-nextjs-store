import type { MetadataRoute } from "next";
import { CATEGORIES, getProduct, PAGE_SIZE, productCountIn, SITE_URL, TOTAL_PRODUCTS } from "@/lib/catalog";

// Sitemap 0 holds the home page and every department page. Sitemaps 1 and 2
// hold 25,000 products each, well under Google's 50,000-URL limit per file.
export const PRODUCTS_PER_SITEMAP = 25_000;
export const SITEMAP_IDS = [0, ...Array.from({ length: Math.ceil(TOTAL_PRODUCTS / PRODUCTS_PER_SITEMAP) }, (_, i) => i + 1)];

export async function generateSitemaps() {
  return SITEMAP_IDS.map((id) => ({ id }));
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  if (id === 0) {
    const pages: MetadataRoute.Sitemap = [{ url: SITE_URL, changeFrequency: "daily", priority: 1 }];
    for (const c of CATEGORIES) {
      const count = Math.ceil(productCountIn(c) / PAGE_SIZE);
      for (let page = 1; page <= count; page++) {
        pages.push({ url: page === 1 ? `${SITE_URL}/c/${c.slug}` : `${SITE_URL}/c/${c.slug}/${page}`, changeFrequency: "daily", priority: page === 1 ? 0.8 : 0.4 });
      }
    }
    return pages;
  }
  const start = (id - 1) * PRODUCTS_PER_SITEMAP + 1;
  const end = Math.min(TOTAL_PRODUCTS, start + PRODUCTS_PER_SITEMAP - 1);
  const out: MetadataRoute.Sitemap = [];
  for (let pid = start; pid <= end; pid++) {
    const p = getProduct(pid)!;
    out.push({ url: `${SITE_URL}/p/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly", priority: 0.6 });
  }
  return out;
}
