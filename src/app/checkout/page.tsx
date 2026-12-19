import type { Metadata } from "next";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Checkout</h1>
      <p className="mb-8 text-sm text-stone-500">Demo only: no payment is taken. Use the phone number 08000000000 to see how a failed order is handled.</p>
      <CheckoutForm />
    </div>
  );
}
