"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { priceCart } from "@/lib/pricing";
import { FIELD } from "@/lib/ui";
import { Select } from "@/components/Select";
import { useHydratedCart } from "@/components/CartButton";
import { CartSummary } from "../cart/CartView";

type Status = { kind: "idle" } | { kind: "submitting" } | { kind: "error"; message: string; fields?: Record<string, string> } | { kind: "done"; orderId: string; total: number };

const STATES = ["Lagos", "Abuja (FCT)", "Ogun", "Oyo", "Rivers", "Kano", "Enugu", "Delta", "Edo", "Kaduna"].map((s) => ({ value: s, label: s }));

const PAYMENTS = [
  { value: "delivery", label: "Pay on delivery", note: "Cash or transfer when it arrives" },
  { value: "card", label: "Card", note: "Demo only, no card details needed" },
];

export function CheckoutForm() {
  const ready = useHydratedCart();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  if (!ready) return <div className="h-60 animate-pulse rounded-2xl bg-stone-100" aria-busy="true" aria-label="Loading checkout" />;

  if (status.kind === "done") {
    return (
      <div className="rounded-2xl bg-emerald-50 p-8" role="status">
        <h2 className="text-xl font-semibold">Order {status.orderId} placed</h2>
        <p className="mt-2 text-stone-700">Thank you. A confirmation would be sent by email and SMS in a live store.</p>
        <Link href="/" className="mt-4 inline-block text-sm underline">Back to the shop</Link>
      </div>
    );
  }

  const cart = priceCart(lines);
  if (cart.items.length === 0) {
    return <p>Your cart is empty. <Link href="/" className="underline">Find something you like</Link>.</p>;
  }

  async function submit(form: HTMLFormElement) {
    setStatus({ kind: "submitting" });
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer: data, lines }),
        signal: AbortSignal.timeout(10_000),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ kind: "error", message: body.message ?? "Something went wrong. Your cart is safe, please try again.", fields: body.fields });
        return;
      }
      clear();
      setStatus({ kind: "done", orderId: body.orderId, total: body.total });
    } catch {
      setStatus({ kind: "error", message: "We could not reach the server. Check your connection and try again; your cart is saved." });
    }
  }

  const fieldError = (name: string) => (status.kind === "error" ? status.fields?.[name] : undefined);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit(e.currentTarget);
        }}
        className="space-y-4"
      >
        {status.kind === "error" && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{status.message}</p>}
        {[
          { name: "name", label: "Full name", type: "text", auto: "name" },
          { name: "email", label: "Email", type: "email", auto: "email" },
          { name: "phone", label: "Phone", type: "tel", auto: "tel" },
          { name: "address", label: "Delivery address", type: "text", auto: "street-address" },
        ].map((f) => (
          <label key={f.name} className="block text-sm">
            <span className="mb-1 block text-stone-600">{f.label}</span>
            <input name={f.name} type={f.type} autoComplete={f.auto} required aria-invalid={!!fieldError(f.name)} aria-describedby={`${f.name}-err`} className={FIELD} />
            <span id={`${f.name}-err`} className="text-xs text-red-700">{fieldError(f.name)}</span>
          </label>
        ))}
        <Select label="State" name="state" options={STATES} defaultValue="Lagos" />
        <fieldset className="text-sm">
          <legend className="mb-1 text-stone-600">Payment</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {PAYMENTS.map((p, i) => (
              <label key={p.value} className="flex cursor-pointer items-start gap-3 rounded-lg border border-stone-300 p-3 transition-colors hover:border-stone-500 has-checked:border-stone-900 has-focus-visible:ring-2 has-focus-visible:ring-stone-900/15">
                <input type="radio" name="payment" value={p.value} defaultChecked={i === 0} className="mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded-full border border-stone-400 outline-none transition-[border-width] checked:border-[5px] checked:border-stone-900" />
                <span>
                  <span className="block font-medium">{p.label}</span>
                  <span className="block text-stone-600">{p.note}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <button disabled={status.kind === "submitting"} className="w-full rounded-lg bg-stone-900 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-60">
          {status.kind === "submitting" ? "Placing order..." : "Place order"}
        </button>
      </form>
      <aside className="h-fit rounded-2xl bg-stone-50 p-6">
        {(() => { const n = cart.items.reduce((sum, l) => sum + l.qty, 0); return <p className="mb-4 text-sm text-stone-600">{n} {n === 1 ? "item" : "items"}</p>; })()}
        <CartSummary {...cart} />
      </aside>
    </div>
  );
}
