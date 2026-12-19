"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { priceCart } from "@/lib/pricing";
import { useHydratedCart } from "@/components/CartButton";
import { CartSummary } from "../cart/CartView";

type Status = { kind: "idle" } | { kind: "submitting" } | { kind: "error"; message: string; fields?: Record<string, string> } | { kind: "done"; orderId: string; total: number };

const STATES = ["Lagos", "Abuja (FCT)", "Ogun", "Oyo", "Rivers", "Kano", "Enugu", "Delta", "Edo", "Kaduna"];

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
  const input = "w-full rounded-lg border border-stone-300 px-3 py-2 aria-[invalid=true]:border-red-600";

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
            <span className="mb-1 block text-stone-700">{f.label}</span>
            <input name={f.name} type={f.type} autoComplete={f.auto} required aria-invalid={!!fieldError(f.name)} aria-describedby={`${f.name}-err`} className={input} />
            <span id={`${f.name}-err`} className="text-xs text-red-700">{fieldError(f.name)}</span>
          </label>
        ))}
        <label className="block text-sm">
          <span className="mb-1 block text-stone-700">State</span>
          <select name="state" className={input} defaultValue="Lagos">{STATES.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        <fieldset className="text-sm">
          <legend className="mb-1 text-stone-700">Payment</legend>
          <label className="mr-6"><input type="radio" name="payment" value="delivery" defaultChecked /> Pay on delivery</label>
          <label><input type="radio" name="payment" value="card" /> Card (demo)</label>
        </fieldset>
        <button disabled={status.kind === "submitting"} className="w-full rounded-lg bg-stone-900 py-3 text-sm font-semibold text-white disabled:opacity-60">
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
