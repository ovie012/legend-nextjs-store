import { NextResponse } from "next/server";
import { MAX_QTY, type CartLine } from "@/lib/cart-shared";
import { priceCart } from "@/lib/pricing";

// Demo checkout. It never trusts the browser: it re-prices every line from
// the catalogue, checks stock and validates the customer details. A real
// store would then create a payment with Paystack or Flutterwave here.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || !Array.isArray(body.lines) || typeof body.customer !== "object") {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  const c = body.customer as Record<string, string>;
  const fields: Record<string, string> = {};
  if (!c.name || c.name.trim().length < 2) fields.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email ?? "")) fields.email = "Enter a valid email address.";
  if (!/^(\+?234|0)[789][01]\d{8}$/.test((c.phone ?? "").replace(/\s/g, ""))) fields.phone = "Enter a Nigerian phone number, e.g. 0803 123 4567.";
  if (!c.address || c.address.trim().length < 8) fields.address = "Enter a full delivery address.";
  if (Object.keys(fields).length) {
    return NextResponse.json({ message: "Please fix the highlighted fields.", fields }, { status: 422 });
  }

  const lines = (body.lines as CartLine[]).filter((l) => Number.isInteger(l?.id) && Number.isInteger(l?.qty) && l.qty >= 1 && l.qty <= MAX_QTY);
  const cart = priceCart(lines);
  if (cart.items.length === 0) return NextResponse.json({ message: "Your cart is empty." }, { status: 400 });

  const soldOut = cart.items.find((l) => l.product.stock < l.qty);
  if (soldOut) {
    return NextResponse.json({ message: `Sorry, only ${soldOut.product.stock} of ${soldOut.product.name} left. Please update your cart.` }, { status: 409 });
  }

  // Lets reviewers see the failure path without breaking anything.
  if (c.phone.replace(/\s/g, "") === "08000000000") {
    return NextResponse.json({ message: "Our payment partner did not respond. Nothing was charged and your cart is saved, please try again." }, { status: 502 });
  }

  const orderId = `LS-${Date.now().toString(36).toUpperCase()}`;
  return NextResponse.json({ orderId, total: cart.total }, { status: 201 });
}
