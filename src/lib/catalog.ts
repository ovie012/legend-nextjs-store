// Deterministic catalogue of 50,000 products.
// Every product is computed from its id, so there is no database and no
// 50,000-item array in memory: a lookup is O(1) and the same id always gives
// the same product on the server, in the browser and at build time.

export const TOTAL_PRODUCTS = 50_000;
export const PAGE_SIZE = 24;

export type Category = {
  slug: string;
  name: string;
  blurb: string;
  types: string[];
  materials: string[];
  priceRange: [number, number];
  hue: number;
};

export const CATEGORIES: Category[] = [
  { slug: "shirts", name: "Shirts", blurb: "Everyday shirts cut for Lagos heat.", types: ["Oxford Shirt", "Linen Shirt", "Polo", "Kaftan Top", "Overshirt"], materials: ["Cotton", "Linen", "Oxford Cotton", "Poplin", "Adire Cotton"], priceRange: [9_000, 38_000], hue: 210 },
  { slug: "trousers", name: "Trousers", blurb: "Chinos, joggers and tailored pairs.", types: ["Chino", "Jogger", "Cargo Pant", "Tailored Trouser", "Short"], materials: ["Cotton Twill", "Linen", "Denim", "Ripstop", "Wool Blend"], priceRange: [11_000, 45_000], hue: 30 },
  { slug: "dresses", name: "Dresses", blurb: "From office to owambe.", types: ["Midi Dress", "Maxi Dress", "Shirt Dress", "Wrap Dress", "Ankara Dress"], materials: ["Ankara", "Linen", "Silk Blend", "Cotton", "Chiffon"], priceRange: [14_000, 70_000], hue: 330 },
  { slug: "shoes", name: "Shoes", blurb: "Sneakers, loafers and sandals.", types: ["Sneaker", "Loafer", "Sandal", "Derby", "Slide"], materials: ["Leather", "Suede", "Canvas", "Knit", "Recycled"], priceRange: [15_000, 95_000], hue: 15 },
  { slug: "bags", name: "Bags", blurb: "Totes, backpacks and crossbodies.", types: ["Tote", "Backpack", "Crossbody", "Duffel", "Clutch"], materials: ["Leather", "Canvas", "Woven Raffia", "Nylon", "Suede"], priceRange: [12_000, 120_000], hue: 45 },
  { slug: "watches", name: "Watches", blurb: "Analogue, digital and smart.", types: ["Field Watch", "Dress Watch", "Chronograph", "Smart Watch", "Diver"], materials: ["Steel", "Titanium", "Leather Strap", "Ceramic", "Rubber Strap"], priceRange: [25_000, 250_000], hue: 260 },
  { slug: "beauty", name: "Beauty", blurb: "Skin, hair and fragrance.", types: ["Face Serum", "Body Butter", "Hair Oil", "Perfume", "Lip Balm"], materials: ["Shea", "Cocoa", "Vitamin C", "Argan", "Hibiscus"], priceRange: [3_500, 60_000], hue: 300 },
  { slug: "home", name: "Home", blurb: "Small things that change a room.", types: ["Throw Pillow", "Scented Candle", "Table Lamp", "Wall Print", "Woven Basket"], materials: ["Woven", "Ceramic", "Oak", "Linen", "Rattan"], priceRange: [6_000, 85_000], hue: 150 },
  { slug: "kitchen", name: "Kitchen", blurb: "Tools for jollof and everything after.", types: ["Chef Knife", "Pot Set", "Blender", "Cutting Board", "Kettle"], materials: ["Stainless", "Cast Iron", "Acacia", "Non-Stick", "Glass"], priceRange: [5_000, 140_000], hue: 0 },
  { slug: "electronics", name: "Electronics", blurb: "Audio, power and accessories.", types: ["Earbuds", "Power Bank", "Speaker", "Phone Case", "Charger"], materials: ["Wireless", "Fast-Charge", "Noise-Cancelling", "Compact", "Rugged"], priceRange: [4_000, 180_000], hue: 195 },
  { slug: "sports", name: "Sports", blurb: "Gear for the pitch and the gym.", types: ["Football", "Yoga Mat", "Water Bottle", "Training Top", "Dumbbell"], materials: ["Breathable", "Grip", "Insulated", "Rubber", "Quick-Dry"], priceRange: [4_500, 75_000], hue: 120 },
  { slug: "kids", name: "Kids", blurb: "Clothes and toys that last.", types: ["Kids Tee", "Building Set", "School Bag", "Puzzle", "Kids Sneaker"], materials: ["Cotton", "Wooden", "Recycled", "Canvas", "Soft-Touch"], priceRange: [3_000, 55_000], hue: 75 },
];

const ADJECTIVES = ["Classic", "Essential", "Premium", "Relaxed", "Slim", "Heritage", "Urban", "Coastal", "Everyday", "Signature", "Modern", "Vintage", "Bold", "Soft", "Structured", "Lightweight"];
const COLOURS = ["Black", "White", "Navy", "Olive", "Sand", "Terracotta", "Forest", "Burgundy", "Ash", "Ochre", "Indigo", "Rose"];

export type Product = {
  id: number;
  slug: string;
  name: string;
  category: Category;
  price: number;
  compareAt: number | null;
  rating: number;
  reviews: number;
  stock: number;
  colour: string;
  material: string;
  description: string;
  hue: number;
  updatedAt: string;
};

// Small, fast, seedable PRNG (mulberry32).
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(r: () => number, list: readonly T[]) => list[Math.floor(r() * list.length)];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const categoryBySlug = new Map(CATEGORIES.map((c) => [c.slug, c]));

/** Products are spread evenly: product id N belongs to category N % 12. */
export function categoryOf(id: number): Category {
  return CATEGORIES[(id - 1) % CATEGORIES.length];
}

const words = (s: string) => s.toLowerCase().split(/[\s-]+/);

type NameParts = { adjective: string; material: string; type: string };

/** Joins the parts and drops repeats, so "Linen" + "Linen Shirt" is a Linen Shirt. */
function productName({ adjective, material, type }: NameParts) {
  const inType = words(type);
  const extra = material.split(" ").filter((w) => !inType.includes(w.toLowerCase()));
  const start = words(material).includes(adjective.toLowerCase()) ? [] : [adjective];
  return [...start, ...extra, type].join(" ");
}

const drawNameParts = (r: () => number, category: Category): NameParts => ({
  adjective: pick(r, ADJECTIVES),
  material: pick(r, category.materials),
  type: pick(r, category.types),
});

export function getProduct(id: number): Product | null {
  if (!Number.isInteger(id) || id < 1 || id > TOTAL_PRODUCTS) return null;
  const r = rng(id * 7919);
  const category = categoryOf(id);
  const parts = drawNameParts(r, category);
  const { material } = parts;
  const colour = pick(r, COLOURS);
  const name = productName(parts);
  const [lo, hi] = category.priceRange;
  const price = Math.round((lo + r() * (hi - lo)) / 50) * 50;
  const onSale = r() < 0.18;
  const compareAt = onSale ? Math.round((price * (1.15 + r() * 0.3)) / 50) * 50 : null;
  const rating = Math.round((3.4 + r() * 1.6) * 10) / 10;
  const reviews = Math.floor(r() * r() * 900);
  const stock = r() < 0.07 ? 0 : 1 + Math.floor(r() * 60);
  const day = 1 + Math.floor(r() * 28);
  const month = 1 + Math.floor(r() * 11);
  return {
    id,
    slug: `${slugify(name)}-${id}`,
    name,
    category,
    price,
    compareAt,
    rating,
    reviews,
    stock,
    colour,
    material,
    description: `${name} in ${colour.toLowerCase()} from our ${category.name.toLowerCase()} range. Chosen for everyday use, quality checked in Lagos, and backed by 7-day returns.`,
    hue: (category.hue + Math.floor(r() * 40) - 20 + 360) % 360,
    updatedAt: `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  };
}

/** The id is the number at the end of the slug, so lookups never scan. */
export function getProductBySlug(slug: string): Product | null {
  const match = /-(\d+)$/.exec(slug);
  if (!match) return null;
  const product = getProduct(Number(match[1]));
  return product && product.slug === slug ? product : null;
}

/**
 * Some names used to repeat a word ("Bold Linen Linen Shirt"). Returns the new
 * slug for one of those old links, so it can redirect instead of breaking.
 */
export function renamedSlug(slug: string): string | null {
  const id = Number(/-(\d+)$/.exec(slug)?.[1]);
  const product = getProduct(id);
  if (!product) return null;
  const { adjective, material, type } = drawNameParts(rng(id * 7919), product.category);
  const oldSlug = `${slugify(`${adjective} ${material} ${type}`)}-${id}`;
  return slug === oldSlug && slug !== product.slug ? product.slug : null;
}

export function productCountIn(category: Category): number {
  const index = CATEGORIES.indexOf(category);
  return Math.floor((TOTAL_PRODUCTS - 1 - index) / CATEGORIES.length) + 1;
}

/** Ids for category page N, computed directly (no scan). */
export function categoryPage(category: Category, page: number): Product[] {
  const index = CATEGORIES.indexOf(category);
  const start = (page - 1) * PAGE_SIZE;
  const out: Product[] = [];
  for (let i = start; i < start + PAGE_SIZE; i++) {
    const id = index + 1 + i * CATEGORIES.length;
    if (id > TOTAL_PRODUCTS) break;
    out.push(getProduct(id)!);
  }
  return out;
}

export type Sort = "featured" | "price-asc" | "price-desc" | "rating";
export const SORTS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

export type Query = { q?: string; category?: string; min?: number; max?: number; sort?: Sort; page?: number };

/**
 * Filtered and sorted listing. In production this would be a search service
 * (Algolia, Meilisearch, Typesense); here it scans the generated catalogue, on
 * the server for the search page and in the browser for the store assistant.
 */
export function searchProducts(query: Query) {
  const term = query.q?.trim().toLowerCase() ?? "";
  const category = query.category ? categoryBySlug.get(query.category) : undefined;
  const terms = term.split(/\s+/).filter(Boolean);
  const matches: Product[] = [];
  const step = category ? CATEGORIES.length : 1;
  const first = category ? CATEGORIES.indexOf(category) + 1 : 1;
  for (let id = first; id <= TOTAL_PRODUCTS; id += step) {
    const p = getProduct(id)!;
    if (query.min !== undefined && p.price < query.min) continue;
    if (query.max !== undefined && p.price > query.max) continue;
    if (terms.length) {
      const hay = `${p.name} ${p.colour} ${p.category.name}`.toLowerCase();
      if (!terms.every((w) => hay.includes(w))) continue;
    }
    matches.push(p);
  }
  switch (query.sort) {
    case "price-asc": matches.sort((a, b) => a.price - b.price); break;
    case "price-desc": matches.sort((a, b) => b.price - a.price); break;
    case "rating": matches.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews); break;
  }
  const page = Math.max(1, query.page ?? 1);
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  return { total: matches.length, page, pages, items: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
}

/** Best sellers used for prerendering and the home page. */
export function featuredProducts(count: number): Product[] {
  const out: Product[] = [];
  for (let id = 1; out.length < count && id <= TOTAL_PRODUCTS; id += 37) {
    const p = getProduct(id)!;
    if (p.stock > 0 && p.rating >= 4.2) out.push(p);
  }
  return out;
}

export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://legend-nextjs-store.vercel.app";
