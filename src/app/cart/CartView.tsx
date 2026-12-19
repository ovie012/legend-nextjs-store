"use client";

import Link from "next/link";
import { MAX_QTY, useCart } from "@/lib/cart";
import { naira } from "@/lib/catalog";
import { FREE_DELIVERY_FROM, priceCart } from "@/lib/pricing";
import { ProductImage } from "@/components/ProductImage";
import { useHydratedCart } from "@/components/CartButton";

export function CartSummary({ subtotal, delivery, total }: { subtotal: number; delivery: number; total: number }) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{naira(subtotal)}</dd></div>
      <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery === 0 ? "Free" : naira(delivery)}</dd></div>
      <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-semibold"><dt>Total</dt><dd>{naira(total)}</dd></div>
    </dl>
  );
}

export function CartView() {
  const ready = useHydratedCart();
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);

  if (!ready) return <div className="h-40 animate-pulse rounded-2xl bg-stone-100" aria-busy="true" aria-label="Loading cart" />;

  const cart = priceCart(lines);
  if (cart.items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center">
        <p className="font-medium">Your cart is empty.</p>
        <Link href="/" className="mt-4 inline-block rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white">Keep shopping</Link>
      </div>
    );
  }

  const toFree = FREE_DELIVERY_FROM - cart.subtotal;
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <ul className="divide-y divide-stone-200">
        {cart.items.map(({ product, qty, total }) => (
          <li key={product.id} className="flex gap-4 py-4">
            <div className="w-20 shrink-0"><ProductImage id={product.id} hue={product.hue} name={product.name} /></div>
            <div className="flex-1">
              <Link href={`/p/${product.slug}`} className="font-medium hover:underline">{product.name}</Link>
              <p className="text-sm text-stone-500">{product.colour} · {naira(product.price)} each</p>
              <div className="mt-2 flex items-center gap-3 text-sm">
                <label className="sr-only" htmlFor={`qty-${product.id}`}>Quantity for {product.name}</label>
                <select id={`qty-${product.id}`} value={qty} onChange={(e) => setQty(product.id, Number(e.target.value))} className="rounded border border-stone-300 px-2 py-1">
                  {Array.from({ length: MAX_QTY }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
                <button type="button" onClick={() => remove(product.id)} className="text-stone-500 underline hover:text-red-700">Remove</button>
              </div>
            </div>
            <p className="font-semibold">{naira(total)}</p>
          </li>
        ))}
      </ul>
      <aside className="h-fit space-y-4 rounded-2xl bg-stone-50 p-6">
        {toFree > 0 && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Add {naira(toFree)} more for free Lagos delivery.</p>}
        <CartSummary {...cart} />
        <Link href="/checkout" className="block rounded-lg bg-stone-900 py-3 text-center text-sm font-semibold text-white hover:bg-stone-700">Checkout</Link>
      </aside>
    </div>
  );
}
