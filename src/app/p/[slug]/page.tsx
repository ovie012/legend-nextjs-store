import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { featuredProducts, getProduct, getProductBySlug, naira, SITE_URL } from "@/lib/catalog";
import { ProductImage } from "@/components/ProductImage";
import { AddToCart } from "@/components/AddToCart";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductGrid } from "@/components/ProductCard";

// Prerender the 200 best sellers at build time. The other 49,800 product
// pages render on their first visit and are then cached, so a build stays
// fast however big the catalogue grows.
export function generateStaticParams() {
  return featuredProducts(200).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) return { title: "Product not found", robots: { index: false } };
  return {
    title: `${p.name} in ${p.colour}`,
    description: `${p.name} in ${p.colour}, ${naira(p.price)}. ${p.description}`.slice(0, 158),
    alternates: { canonical: `/p/${p.slug}` },
    openGraph: { type: "website", title: p.name, url: `/p/${p.slug}` },
  };
}

export default async function ProductPage({ params }: PageProps<"/p/[slug]">) {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) notFound();

  const related = [1, 2, 3, 4].map((n) => getProduct(((p.id + n * 12 - 1) % 50_000) + 1)!);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: `LS-${p.id}`,
    description: p.description,
    color: p.colour,
    material: p.material,
    category: p.category.name,
    brand: { "@type": "Brand", name: "Legend Store" },
    aggregateRating: p.reviews > 0 ? { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviews } : undefined,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/p/${p.slug}`,
      priceCurrency: "NGN",
      price: p.price,
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: p.category.name, href: `/c/${p.category.slug}` }, { name: p.name, href: `/p/${p.slug}` }]} />
      <div className="grid gap-10 md:grid-cols-2">
        <ProductImage id={p.id} hue={p.hue} name={p.name} />
        <div className="space-y-5">
          <h1 className="text-3xl font-bold tracking-tight">{p.name}</h1>
          <p className="text-sm text-stone-500"><span aria-hidden>★</span> {p.rating} from {p.reviews} reviews · {p.colour} · {p.material}</p>
          <p className="text-2xl">
            <span className="font-semibold">{naira(p.price)}</span>
            {p.compareAt && <span className="ml-3 text-lg text-stone-400 line-through">{naira(p.compareAt)}</span>}
          </p>
          <p className="leading-relaxed text-stone-700">{p.description}</p>
          <p className={`text-sm font-medium ${p.stock > 0 ? "text-emerald-700" : "text-red-700"}`}>{p.stock > 0 ? (p.stock < 6 ? `Only ${p.stock} left` : "In stock, ships in 24 hours") : "Out of stock"}</p>
          <AddToCart id={p.id} inStock={p.stock > 0} />
          <ul className="space-y-1 border-t border-stone-200 pt-5 text-sm text-stone-600">
            <li>Free delivery in Lagos on orders over ₦50,000</li>
            <li>Pay on delivery or by card</li>
            <li>7-day returns</li>
          </ul>
        </div>
      </div>
      <section aria-labelledby="related" className="mt-16">
        <h2 id="related" className="mb-6 text-xl font-bold">More in {p.category.name}</h2>
        <ProductGrid products={related} />
      </section>
    </article>
  );
}
