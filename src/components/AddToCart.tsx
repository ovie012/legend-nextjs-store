"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";
import { QuantitySelect } from "./QuantitySelect";

export function AddToCart({ id, stock }: { id: number; stock: number }) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (stock === 0) {
    return <p className="rounded-lg bg-stone-100 px-4 py-3 text-sm font-medium text-stone-600">Sold out. Check back soon.</p>;
  }

  return (
    <div className="flex items-center gap-3">
      <QuantitySelect label="Quantity" qty={qty} stock={stock} onChange={setQty} className="w-20 [&>button]:h-11" />
      <button
        type="button"
        onClick={() => {
          useCart.persist.rehydrate();
          add(id, qty);
          setAdded(true);
          setTimeout(() => setAdded(false), 1800);
        }}
        className="h-11 flex-1 rounded-lg bg-stone-900 px-6 text-sm font-semibold text-white transition hover:bg-stone-700"
      >
        {added ? "Added to cart" : "Add to cart"}
      </button>
      <span role="status" className="sr-only">{added ? "Added to cart" : ""}</span>
    </div>
  );
}
