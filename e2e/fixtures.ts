import { expect, type Page } from "@playwright/test";
import type { Product } from "../src/lib/catalog";

/** Open a product page and add it to the cart with the given quantity. */
export async function addToCart(page: Page, product: Product, qty = 1) {
  await page.goto(`/p/${product.slug}`);
  await expect(page.getByRole("heading", { level: 1, name: product.name })).toBeVisible();
  if (qty > 1) await page.getByLabel("Quantity", { exact: true }).selectOption(String(qty));
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("button", { name: "Added to cart" })).toBeVisible();
}

/** The cart badge in the header, read by its accessible label. */
export const cartBadge = (page: Page) => page.getByRole("banner").getByRole("link", { name: /^Cart/ });
