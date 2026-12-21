import { expect, test } from "@playwright/test";
import { cheapProduct, DELIVERY_FEE, lowStockProduct, soldOutProduct, validCustomer } from "./catalog";

// The checkout API must never trust the browser. These tests call it directly.
test.describe("Checkout API", () => {
  test.skip(({ isMobile }) => isMobile, "API tests do not depend on the device");

  test("re-prices the order on the server", async ({ request }) => {
    const res = await request.post("/api/checkout", {
      data: { customer: validCustomer, lines: [{ id: cheapProduct.id, qty: 1, price: 1 }] },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.orderId).toMatch(/^LS-/);
    // The fake "price: 1" sent by the client is ignored.
    expect(body.total).toBe(cheapProduct.price + DELIVERY_FEE);
  });

  test("rejects a malformed request", async ({ request }) => {
    const res = await request.post("/api/checkout", { data: { hello: "world" } });
    expect(res.status()).toBe(400);
  });

  test("rejects an empty or invalid cart", async ({ request }) => {
    const res = await request.post("/api/checkout", {
      data: { customer: validCustomer, lines: [{ id: 999_999, qty: 1 }, { id: cheapProduct.id, qty: 50 }] },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe("Your cart is empty.");
  });

  test("returns field errors for bad customer details", async ({ request }) => {
    const res = await request.post("/api/checkout", {
      data: { customer: { ...validCustomer, email: "x", phone: "1" }, lines: [{ id: cheapProduct.id, qty: 1 }] },
    });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(Object.keys(body.fields).sort()).toEqual(["email", "phone"]);
  });

  test("refuses to sell more than is in stock", async ({ request }) => {
    for (const [product, qty] of [[soldOutProduct, 1], [lowStockProduct, lowStockProduct.stock + 1]] as const) {
      const res = await request.post("/api/checkout", { data: { customer: validCustomer, lines: [{ id: product.id, qty }] } });
      expect(res.status()).toBe(409);
      expect((await res.json()).message).toContain(product.name);
    }
  });
});
