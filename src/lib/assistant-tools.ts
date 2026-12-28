import type { ToolDefinition, ToolSource } from "@tensorpass/aiconnect";
import { useCart } from "./cart";
import { MAX_QTY } from "./cart-shared";
import { CATEGORIES, getProduct, searchProducts, SORTS, type Product, type Sort } from "./catalog";
import { priceCart } from "./pricing";

// The assistant's tools. They run in the shopper's browser on the same
// catalogue, cart and pricing functions as the rest of the store, so the
// assistant can never quote a price the cart would not charge.

const MAX_RESULTS = 5;

const definitions: ToolDefinition[] = [
  {
    name: "search_products",
    description: `Search the store. Returns up to ${MAX_RESULTS} products with prices in naira. Every word of the query must match the product's name, colour or department, so use one to three words.`,
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "One to three words, such as 'linen shirt' or 'black sneaker'" },
        department: { type: "string", enum: CATEGORIES.map((c) => c.slug) },
        min_price: { type: "number", description: "Lowest price in naira" },
        max_price: { type: "number", description: "Highest price in naira" },
        sort: { type: "string", enum: SORTS.map((s) => s.value) },
      },
    },
  },
  {
    name: "view_cart",
    description: "Read the shopper's cart: the items, the delivery fee and the total in naira.",
    annotations: { readOnlyHint: true },
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "add_to_cart",
    description: "Add a product to the shopper's cart. Use an id that search_products returned.",
    annotations: { readOnlyHint: false, destructiveHint: false },
    inputSchema: {
      type: "object",
      properties: {
        product_id: { type: "integer" },
        quantity: { type: "integer", minimum: 1, maximum: MAX_QTY },
      },
      required: ["product_id"],
    },
  },
];

const summary = (p: Product) => ({
  id: p.id,
  name: p.name,
  colour: p.colour,
  department: p.category.name,
  price: p.price,
  rating: p.rating,
  reviews: p.reviews,
  in_stock: p.stock > 0,
  url: `/p/${p.slug}`,
});

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 80) : undefined);
const amount = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : undefined);

function search(args: Record<string, unknown>) {
  const sort = SORTS.find((s) => s.value === args.sort)?.value as Sort | undefined;
  const { items, total } = searchProducts({
    q: text(args.query),
    category: text(args.department),
    min: amount(args.min_price),
    max: amount(args.max_price),
    sort,
  });
  // In-stock products first, so the assistant does not lead with something the shopper cannot buy.
  const ordered = [...items.filter((p) => p.stock > 0), ...items.filter((p) => p.stock === 0)];
  return { total_matches: total, products: ordered.slice(0, MAX_RESULTS).map(summary) };
}

async function viewCart() {
  await useCart.persist.rehydrate();
  const { items, subtotal, delivery, total } = priceCart(useCart.getState().lines);
  return {
    items: items.map((l) => ({ id: l.product.id, name: l.product.name, quantity: l.qty, total: l.total })),
    subtotal,
    delivery,
    total,
  };
}

async function addToCart(args: Record<string, unknown>) {
  const product = getProduct(Number(args.product_id));
  if (!product) throw new Error("No product has that id. Search again and use an id from the results.");
  const quantity = args.quantity === undefined ? 1 : Number(args.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error("The quantity must be a whole number of 1 or more.");

  // Read the saved cart first, so a change made in another tab is kept.
  await useCart.persist.rehydrate();
  const inCart = useCart.getState().lines.find((l) => l.id === product.id)?.qty ?? 0;
  const limit = Math.min(MAX_QTY, product.stock);
  if (product.stock === 0) throw new Error(`${product.name} is sold out.`);
  if (inCart + quantity > limit) {
    throw new Error(`The cart can hold at most ${limit} of ${product.name}, and it already has ${inCart}.`);
  }
  useCart.getState().add(product.id, quantity);
  return { added: product.name, quantity, cart: await viewCart() };
}

export const storeTools: ToolSource = {
  async listTools() {
    return definitions;
  },
  async callTool(name, args) {
    switch (name) {
      case "search_products": return JSON.stringify(search(args));
      case "view_cart": return JSON.stringify(await viewCart());
      case "add_to_cart": return JSON.stringify(await addToCart(args));
      default: throw new Error(`Unknown tool ${name}`);
    }
  },
};
