import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";
import { CartButton } from "./CartButton";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Legend<span className="text-amber-600">.</span>store
        </Link>
        <form action="/search" role="search" className="flex-1">
          <label htmlFor="site-search" className="sr-only">Search 50,000 products</label>
          <input
            id="site-search"
            name="q"
            type="search"
            placeholder="Search 50,000 products"
            className="w-full max-w-md rounded-full border border-stone-300 bg-stone-50 px-4 py-2 text-sm outline-none focus:border-stone-900"
          />
        </form>
        <CartButton />
      </div>
      <nav aria-label="Categories" className="mx-auto max-w-6xl overflow-x-auto px-4 pb-2">
        <ul className="flex gap-4 text-sm text-stone-600">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={`/c/${c.slug}`} className="whitespace-nowrap hover:text-stone-900">{c.name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
