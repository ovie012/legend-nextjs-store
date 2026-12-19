import { getProduct, type Product } from "./catalog";
import type { CartLine } from "./cart-shared";

export const FREE_DELIVERY_FROM = 50_000;
export const DELIVERY_FEE = 3_500;

export type PricedLine = { product: Product; qty: number; total: number };

/** One pricing function used by the cart page AND the checkout API. */
export function priceCart(lines: CartLine[]) {
  const items: PricedLine[] = [];
  for (const line of lines) {
    const product = getProduct(line.id);
    if (!product || !Number.isInteger(line.qty) || line.qty < 1) continue;
    items.push({ product, qty: line.qty, total: product.price * line.qty });
  }
  const subtotal = items.reduce((n, l) => n + l.total, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { items, subtotal, delivery, total: subtotal + delivery };
}
