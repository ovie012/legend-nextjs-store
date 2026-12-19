import Link from "next/link";
import { naira, type Product } from "@/lib/catalog";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product }: { product: Product }) {
  return (
    <li className="group">
      <Link href={`/p/${product.slug}`} prefetch={true} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 rounded-xl">
        <div className="overflow-hidden rounded-xl">
          <ProductImage id={product.id} hue={product.hue} name={product.name} className="transition-transform duration-300 group-hover:scale-[1.03]" />
        </div>
        <div className="mt-3 space-y-1">
          <p className="text-xs uppercase tracking-wide text-stone-500">{product.category.name}</p>
          <h3 className="text-sm font-medium text-stone-900 line-clamp-1">{product.name}</h3>
          <p className="text-sm">
            <span className="font-semibold">{naira(product.price)}</span>
            {product.compareAt && <span className="ml-2 text-stone-400 line-through">{naira(product.compareAt)}</span>}
          </p>
          <p className="text-xs text-stone-500">
            <span aria-hidden>★</span> {product.rating} ({product.reviews})
            {product.stock === 0 && <span className="ml-2 font-medium text-red-700">Sold out</span>}
          </p>
        </div>
      </Link>
    </li>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</ul>;
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className="aspect-[4/5] w-full animate-pulse rounded-xl bg-stone-200" />
          <div className="mt-3 h-3 w-1/3 animate-pulse rounded bg-stone-200" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-stone-200" />
        </li>
      ))}
    </ul>
  );
}
