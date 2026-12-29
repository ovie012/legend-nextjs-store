import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES, naira, searchProducts, SORTS, type Sort } from "@/lib/catalog";
import { Select } from "@/components/Select";
import { FIELD } from "@/lib/ui";
import { ProductGrid, ProductGridSkeleton } from "@/components/ProductCard";

// Search and filter results change with every query string, so they are
// rendered per request and kept out of the index. Department pages are the
// indexable entry points.
export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
  alternates: { canonical: "/search" },
};

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | undefined) => (v && /^\d+$/.test(v) ? Number(v) : undefined);

const DEPARTMENTS = [{ value: "", label: "All departments" }, ...CATEGORIES.map((c) => ({ value: c.slug, label: c.name, hue: c.hue }))];

function priceRange(min?: number, max?: number) {
  if (min !== undefined && max !== undefined) return ` between ${naira(min)} and ${naira(max)}`;
  if (min !== undefined) return ` from ${naira(min)}`;
  return max !== undefined ? ` up to ${naira(max)}` : "";
}

const FILTER_BAR = "mb-8 grid grid-cols-2 gap-3 rounded-2xl bg-stone-50 p-4 lg:grid-cols-[2fr_1.4fr_1.4fr_1fr_1fr_auto] lg:items-end";

/** The same height as the real filters, so the products do not jump when they load. */
function ResultsSkeleton() {
  return (
    <>
      <div aria-hidden className={`${FILTER_BAR} h-[17.75rem] lg:h-[5.875rem]`} />
      <div aria-hidden className="mb-6 h-5" />
      <ProductGridSkeleton />
    </>
  );
}

async function Results({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const q = one(sp.q)?.slice(0, 80);
  const category = one(sp.category);
  const sortParam = one(sp.sort) as Sort | undefined;
  const sort = SORTS.some((s) => s.value === sortParam) ? sortParam : "featured";
  const min = num(one(sp.min));
  const max = num(one(sp.max));
  const page = num(one(sp.page)) ?? 1;
  const result = searchProducts({ q, category, sort, min, max, page });

  const link = (changes: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams();
    const merged = { q, category, sort, min, max, page: undefined as number | undefined, ...changes };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "" && v !== "featured") next.set(k, String(v));
    return `/search?${next.toString()}`;
  };

  return (
    <>
      {/* The key resets the fields when a link, such as "Clear all filters", changes the search. */}
      <form key={link({})} action="/search" className={FILTER_BAR}>
        <label className="col-span-2 text-sm lg:col-span-1">
          <span className="mb-1 block text-stone-600">Search</span>
          <input name="q" defaultValue={q} className={FIELD} placeholder="e.g. linen shirt" />
        </label>
        <Select label="Department" name="category" options={DEPARTMENTS} defaultValue={category} />
        <Select label="Sort by" name="sort" options={SORTS} defaultValue={sort} />
        <label className="text-sm"><span className="mb-1 block text-stone-600">Lowest price (₦)</span><input name="min" inputMode="numeric" defaultValue={min} placeholder="0" className={FIELD} /></label>
        <label className="text-sm"><span className="mb-1 block text-stone-600">Highest price (₦)</span><input name="max" inputMode="numeric" defaultValue={max} placeholder="Any" className={FIELD} /></label>
        <button className="col-span-2 rounded-lg bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-700 lg:col-span-1">Apply</button>
      </form>

      <p className="mb-6 text-sm text-stone-600" role="status">
        {result.total.toLocaleString()} results{q ? ` for "${q}"` : ""}
        {priceRange(min, max)}
      </p>

      {result.total === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center">
          <p className="font-medium">No products match those filters.</p>
          <Link href="/search" className="mt-3 inline-block text-sm underline">Clear all filters</Link>
        </div>
      ) : (
        <ProductGrid products={result.items} />
      )}

      {result.pages > 1 && (
        <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2 text-sm">
          {result.page > 1 && <Link href={link({ page: result.page - 1 })} className="rounded-lg border border-stone-300 px-4 py-2 hover:border-stone-900">Previous</Link>}
          <span className="px-3 text-stone-500">Page {result.page} of {result.pages.toLocaleString()}</span>
          {result.page < result.pages && <Link href={link({ page: result.page + 1 })} className="rounded-lg border border-stone-300 px-4 py-2 hover:border-stone-900">Next</Link>}
        </nav>
      )}
    </>
  );
}

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Search and filter</h1>
      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
