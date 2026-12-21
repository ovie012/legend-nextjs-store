// Test data comes from the same deterministic catalogue the app uses, so the
// tests never hard-code product names or prices that could drift.
import { getProduct, TOTAL_PRODUCTS, type Product } from "../src/lib/catalog";
import { DELIVERY_FEE, FREE_DELIVERY_FROM } from "../src/lib/pricing";

export { DELIVERY_FEE, FREE_DELIVERY_FROM };

function find(test: (p: Product) => boolean, from = 1): Product {
  for (let id = from; id <= TOTAL_PRODUCTS; id++) {
    const p = getProduct(id)!;
    if (test(p)) return p;
  }
  throw new Error("No product matches");
}

/** In stock and cheap enough that one unit does not qualify for free delivery. */
export const cheapProduct = find((p) => p.stock >= 10 && p.price < FREE_DELIVERY_FROM / 4);
/** A second, different in-stock product. */
export const otherProduct = find((p) => p.stock >= 10 && p.id !== cheapProduct.id && p.price < FREE_DELIVERY_FROM / 4, cheapProduct.id + 1);
/** Sold out, to test the out-of-stock paths. */
export const soldOutProduct = find((p) => p.stock === 0);
/** In stock, but with fewer units than the 10 a shopper can pick. */
export const lowStockProduct = find((p) => p.stock > 0 && p.stock < 10);

/** Format a number the way the store shows prices. */
export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export const validCustomer = {
  name: "Ada Okafor",
  email: "ada@example.com",
  phone: "0803 123 4567",
  address: "12 Admiralty Way, Lekki Phase 1",
};
