import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES, naira, searchProducts, SORTS, type Sort } from "@/lib/catalog";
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
      <form action="/search" className="mb-8 grid gap-3 rounded-2xl bg-stone-50 p-4 sm:grid-cols-5">
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block text-stone-600">Search</span>
          <input name="q" defaultValue={q} className="w-full rounded-lg border border-stone-300 px-3 py-2" placeholder="e.g. linen shirt" />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-stone-600">Department</span>
          <select name="category" defaultValue={category ?? ""} className="w-full rounded-lg border border-stone-300 px-3 py-2">
            <option value="">All</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-stone-600">Sort</span>
          <select name="sort" defaultValue={sort} className="w-full rounded-lg border border-stone-300 px-3 py-2">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
        <div className="flex gap-2 text-sm">
          <label className="flex-1"><span className="mb-1 block text-stone-600">Min ₦</span><input name="min" inputMode="numeric" defaultValue={min} className="w-full rounded-lg border border-stone-300 px-3 py-2" /></label>
          <label className="flex-1"><span className="mb-1 block text-stone-600">Max ₦</span><input name="max" inputMode="numeric" defaultValue={max} className="w-full rounded-lg border border-stone-300 px-3 py-2" /></label>
        </div>
        <button className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white sm:col-span-5 sm:justify-self-end">Apply</button>
      </form>

      <p className="mb-6 text-sm text-stone-600" role="status">
        {result.total.toLocaleString()} results{q ? ` for "${q}"` : ""}
        {min !== undefined || max !== undefined ? ` between ${naira(min ?? 0)} and ${max !== undefined ? naira(max) : "any price"}` : ""}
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
          {result.page > 1 && <Link href={link({ page: result.page - 1 })} className="rounded-lg border border-stone-300 px-4 py-2">Previous</Link>}
          <span className="px-3 text-stone-500">Page {result.page} of {result.pages.toLocaleString()}</span>
          {result.page < result.pages && <Link href={link({ page: result.page + 1 })} className="rounded-lg border border-stone-300 px-4 py-2">Next</Link>}
        </nav>
      )}
    </>
  );
}

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Search and filter</h1>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
