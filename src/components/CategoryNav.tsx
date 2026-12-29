"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type NavItem = { slug: string; name: string };

export function CategoryLinks({ items, current }: { items: NavItem[]; current?: string }) {
  return (
    <ul className="flex gap-4 text-sm text-stone-600">
      {items.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/c/${c.slug}`}
            aria-current={c.slug === current ? "true" : undefined}
            className="block whitespace-nowrap border-b-2 border-transparent pb-2 hover:text-stone-900 aria-[current]:border-amber-500 aria-[current]:font-medium aria-[current]:text-stone-900"
          >
            {c.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Marks the department being browsed and, on a phone, scrolls it into view. */
export function CategoryNav({ items }: { items: NavItem[] }) {
  const [, section, slug] = usePathname().split("/");
  const current = section === "c" ? slug : undefined;
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = box.current?.parentElement;
    const link = box.current?.querySelector<HTMLElement>("[aria-current]");
    if (!row || !link) return;
    const offset = link.getBoundingClientRect().left - row.getBoundingClientRect().left;
    row.scrollLeft += offset - (row.clientWidth - link.offsetWidth) / 2;
  }, [current]);

  return <div ref={box}><CategoryLinks items={items} current={current} /></div>;
}
