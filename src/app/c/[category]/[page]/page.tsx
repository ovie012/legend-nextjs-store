import type { Metadata } from "next";
import { CATEGORIES, categoryBySlug } from "@/lib/catalog";
import { CategoryListing } from "@/components/CategoryListing";

// Pages 2 and 3 of every department are prerendered; deeper pages are
// rendered on first visit and then served from the cache.
export function generateStaticParams() {
  return CATEGORIES.flatMap((c) => ["2", "3"].map((page) => ({ category: c.slug, page })));
}

export async function generateMetadata({ params }: PageProps<"/c/[category]/[page]">): Promise<Metadata> {
  const { category, page } = await params;
  const c = categoryBySlug.get(category);
  if (!c) return { title: "Department not found", robots: { index: false } };
  return {
    title: `${c.name}, page ${page}`,
    description: `${c.blurb} Page ${page} of ${c.name.toLowerCase()} at Legend Store.`,
    alternates: { canonical: `/c/${c.slug}/${page}` },
  };
}

export default async function CategoryPagedPage({ params }: PageProps<"/c/[category]/[page]">) {
  const { category, page } = await params;
  return <CategoryListing slug={category} page={Number(page)} />;
}
