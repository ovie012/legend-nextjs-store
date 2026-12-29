import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES } from "@/lib/catalog";
import { CartButton } from "./CartButton";
import { CategoryLinks, CategoryNav } from "./CategoryNav";

const NAV_ITEMS = CATEGORIES.map(({ slug, name }) => ({ slug, name }));

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 sm:flex-nowrap sm:py-3">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Legend<span className="text-amber-600">.</span>store
        </Link>
        <form action="/search" role="search" className="order-last w-full sm:order-none sm:flex-1">
          <label htmlFor="site-search" className="sr-only">Search 50,000 products</label>
          <input
            id="site-search"
            name="q"
            type="search"
            placeholder="Search 50,000 products"
            className="w-full rounded-full border border-stone-300 bg-stone-50 px-4 py-2 text-base outline-none hover:border-stone-500 focus:border-stone-900 sm:max-w-md sm:text-sm"
          />
        </form>
        <CartButton />
      </div>
      <nav aria-label="Categories" className="mx-auto max-w-6xl overflow-x-auto px-4 [scrollbar-width:none]">
        <Suspense fallback={<CategoryLinks items={NAV_ITEMS} />}><CategoryNav items={NAV_ITEMS} /></Suspense>
      </nav>
    </header>
  );
}
