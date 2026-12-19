import type { Metadata } from "next";
import { CATEGORIES, categoryBySlug } from "@/lib/catalog";
import { CategoryListing } from "@/components/CategoryListing";

// All 12 departments are prerendered at build time.
export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/c/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = categoryBySlug.get(category);
  if (!c) return { title: "Department not found", robots: { index: false } };
  return {
    title: `${c.name}: shop online in Nigeria`,
    description: `${c.blurb} Shop ${c.name.toLowerCase()} at Legend Store with delivery across Nigeria.`,
    alternates: { canonical: `/c/${c.slug}` },
  };
}

export default async function CategoryPage({ params }: PageProps<"/c/[category]">) {
  const { category } = await params;
  return <CategoryListing slug={category} page={1} />;
}
