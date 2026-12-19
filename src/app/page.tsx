import Link from "next/link";
import { CATEGORIES, featuredProducts, productCountIn, TOTAL_PRODUCTS } from "@/lib/catalog";
import { ProductGrid } from "@/components/ProductCard";

export default function Home() {
  const featured = featuredProducts(8);
  return (
    <div className="space-y-14">
      <section className="rounded-3xl bg-stone-900 px-6 py-14 text-white sm:px-12">
        <p className="text-sm uppercase tracking-widest text-amber-400">Free delivery in Lagos over ₦50,000</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">Everything you need, from {TOTAL_PRODUCTS.toLocaleString()} products.</h1>
        <p className="mt-4 max-w-xl text-stone-300">Browse twelve departments, filter by price, and check out in under a minute.</p>
        <Link href="/c/shirts" className="mt-8 inline-block rounded-full bg-white px-6 py-3 text-sm font-semibold text-stone-900 hover:bg-amber-100">Start shopping</Link>
      </section>

      <section aria-labelledby="departments">
        <h2 id="departments" className="text-2xl font-bold tracking-tight">Shop by department</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={`/c/${c.slug}`} className="block rounded-xl p-5 transition hover:-translate-y-0.5" style={{ background: `hsl(${c.hue} 60% 93%)` }}>
                <span className="block font-semibold">{c.name}</span>
                <span className="text-xs text-stone-600">{productCountIn(c).toLocaleString()} products</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="best-sellers">
        <h2 id="best-sellers" className="mb-6 text-2xl font-bold tracking-tight">Best sellers</h2>
        <ProductGrid products={featured} />
      </section>
    </div>
  );
}
