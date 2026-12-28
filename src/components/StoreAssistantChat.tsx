"use client";

import { AiConnect } from "@tensorpass/aiconnect";
import { AiChatPopup, AiConnectProvider, type ChatTurn } from "@tensorpass/aiconnect-react";
import "@tensorpass/aiconnect-react/styles.css";
import Link from "next/link";
import { useState } from "react";
import { storeTools } from "@/lib/assistant-tools";
import { getProduct, naira, type Product } from "@/lib/catalog";
import { ProductImage } from "./ProductImage";

// Public by design: it names this site to TensorPass and grants no access. It
// gives new shoppers a few free answers before they need to sign in.
const SITE_KEY = process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY ?? "tpk_qSvRZpbbrNK_KCopjBKu2eoc";

const SYSTEM = [
  "You are the shopping assistant of Legend Store, a demo shop that delivers across Nigeria. No real orders are taken.",
  "Search the store before you recommend anything, and recommend only products the search returned.",
  "Prices are in naira. If a search finds nothing, try again with fewer words.",
  "Add a product to the cart only when the shopper asks for it.",
  "The page shows the products you found as cards under your answer, so keep the answer to one or two sentences.",
].join(" ");

const LABELS = {
  search_products: "Searching the store",
  view_cart: "Reading your cart",
  add_to_cart: "Adding to your cart",
};

/** The products of the turn's last search, read from the catalogue by id. */
function foundProducts(turn: ChatTurn): Product[] {
  const result = turn.tools.findLast(({ call }) => call.name === "search_products")?.result;
  if (typeof result !== "string") return [];
  try {
    const { products } = JSON.parse(result) as { products: { id: number }[] };
    return products.flatMap(({ id }) => getProduct(id) ?? []);
  } catch {
    return []; // A failed search returns a plain sentence, not JSON.
  }
}

function ProductResults({ products, onPick }: { products: Product[]; onPick: () => void }) {
  return (
    <ul aria-label="Products found" className="mt-3 space-y-2">
      {products.map((p) => (
        <li key={p.id}>
          <Link href={`/p/${p.slug}`} onClick={onPick} className="flex items-center gap-3 rounded-xl border border-stone-200 p-2 text-stone-900 hover:border-stone-900">
            <span className="w-12 shrink-0"><ProductImage id={p.id} hue={p.hue} name={p.name} /></span>
            <span className="min-w-0 text-sm">
              <span className="block truncate font-medium">{p.name}</span>
              <span className="block text-stone-600">{naira(p.price)}{p.stock === 0 ? ", sold out" : ""}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function StoreAssistantChat() {
  const [client] = useState(() => new AiConnect({ siteKey: SITE_KEY }));
  const [open, setOpen] = useState(true);
  return (
    <AiConnectProvider client={client} locale="en">
      <AiChatPopup
        open={open}
        onOpenChange={setOpen}
        title="Store assistant"
        system={SYSTEM}
        tools={storeTools}
        toolLabels={LABELS}
        suggestions={["A linen shirt under ₦20,000", "Top rated sneakers", "What is in my cart?"]}
        approval="ask"
        approvalDetails={(call) => {
          const product = getProduct(Number(call.arguments.product_id));
          if (!product) return null;
          const quantity = Number(call.arguments.quantity ?? 1);
          return <p>Add {quantity} × {product.name} ({naira(product.price)} each) to your cart?</p>;
        }}
        renderToolResults={(turn) => {
          const products = foundProducts(turn);
          // The chat fills a phone's screen, so close it to show the product page.
          return products.length ? <ProductResults products={products} onPick={() => setOpen(false)} /> : null;
        }}
        credit
      />
    </AiConnectProvider>
  );
}
