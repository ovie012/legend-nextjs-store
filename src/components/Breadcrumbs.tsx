import Link from "next/link";
import { SITE_URL } from "@/lib/catalog";

export type Crumb = { name: string; href: string };

/** Visible breadcrumbs plus matching BreadcrumbList structured data. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.href}` })),
  };
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-stone-500">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ol className="flex flex-wrap gap-1">
        {items.map((c, i) => (
          <li key={c.href} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden>/</span>}
            {i === items.length - 1 ? <span aria-current="page" className="text-stone-900">{c.name}</span> : <Link href={c.href} className="hover:text-stone-900">{c.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
