import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryBySlug, categoryPage, PAGE_SIZE, productCountIn } from "@/lib/catalog";
import { ProductGrid } from "./ProductCard";
import { Breadcrumbs } from "./Breadcrumbs";

export function pagesIn(slug: string) {
  const c = categoryBySlug.get(slug);
  return c ? Math.ceil(productCountIn(c) / PAGE_SIZE) : 0;
}

/**
 * Category listing. Pages live in the path (/c/shoes, /c/shoes/2) so every
 * page is a crawlable, cacheable URL with its own canonical. Sorting and
 * price filters go to /search, which is noindex, so filter combinations can
 * never flood the index with near-duplicate pages.
 */
export function CategoryListing({ slug, page }: { slug: string; page: number }) {
  const category = categoryBySlug.get(slug);
  const pages = pagesIn(slug);
  if (!category || !Number.isInteger(page) || page < 1 || page > pages) notFound();
  const products = categoryPage(category, page);
  const href = (n: number) => (n === 1 ? `/c/${slug}` : `/c/${slug}/${n}`);
  const crumbs = [{ name: "Home", href: "/" }, { name: category.name, href: `/c/${slug}` }];
  if (page > 1) crumbs.push({ name: `Page ${page}`, href: href(page) });

  return (
    <div>
      <Breadcrumbs items={crumbs} />
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{category.name}{page > 1 && <span className="text-stone-400"> · page {page}</span>}</h1>
          <p className="mt-1 text-stone-600">{category.blurb} {productCountIn(category).toLocaleString()} products.</p>
        </div>
        <Link href={`/search?category=${slug}&sort=price-asc`} className="rounded-full border border-stone-300 px-4 py-2 text-sm hover:border-stone-900">Sort and filter</Link>
      </div>
      <ProductGrid products={products} />
      <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2 text-sm">
        {page > 1 && <Link href={href(page - 1)} rel="prev" className="rounded-lg border border-stone-300 px-4 py-2 hover:border-stone-900">Previous</Link>}
        <span className="px-3 text-stone-500">Page {page} of {pages}</span>
        {page < pages && <Link href={href(page + 1)} rel="next" prefetch={true} className="rounded-lg border border-stone-300 px-4 py-2 hover:border-stone-900">Next</Link>}
      </nav>
    </div>
  );
}
