"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";

/** Rehydrates the persisted cart once, after mount, so server and client HTML match. */
export function useHydratedCart() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.resolve(useCart.persist.rehydrate()).then(() => setReady(true));
  }, []);
  return ready;
}

export function CartButton() {
  const ready = useHydratedCart();
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  return (
    <Link href="/cart" className="relative rounded-full border border-stone-300 px-4 py-2 text-sm font-medium hover:border-stone-900">
      Cart
      <span className="ml-2 inline-block min-w-5 rounded-full bg-stone-900 px-1.5 text-center text-xs text-white" aria-label={`${ready ? count : 0} items in cart`}>
        {ready ? count : 0}
      </span>
    </Link>
  );
}
