"use client";

import { useState } from "react";
import { MAX_QTY, useCart } from "@/lib/cart";

export function AddToCart({ id, inStock }: { id: number; inStock: boolean }) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!inStock) {
    return <p className="rounded-lg bg-stone-100 px-4 py-3 text-sm font-medium text-stone-600">Sold out. Check back soon.</p>;
  }

  return (
    <div className="flex items-center gap-3">
      <label htmlFor="qty" className="sr-only">Quantity</label>
      <select id="qty" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="rounded-lg border border-stone-300 px-3 py-3 text-sm">
        {Array.from({ length: MAX_QTY }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
      <button
        type="button"
        onClick={() => {
          useCart.persist.rehydrate();
          add(id, qty);
          setAdded(true);
          setTimeout(() => setAdded(false), 1800);
        }}
        className="flex-1 rounded-lg bg-stone-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-700"
      >
        {added ? "Added to cart" : "Add to cart"}
      </button>
      <span role="status" className="sr-only">{added ? "Added to cart" : ""}</span>
    </div>
  );
}
