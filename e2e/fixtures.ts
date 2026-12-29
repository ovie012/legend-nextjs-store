import { expect, type Page } from "@playwright/test";
import type { Product } from "../src/lib/catalog";

/** Pick an option from one of the store's custom dropdowns. */
export async function pick(page: Page, label: string, option: string) {
  const box = page.getByRole("combobox", { name: label, exact: true });
  await box.click();
  await page.getByRole("listbox", { name: label, exact: true }).getByRole("option", { name: option, exact: true }).click();
  await expect(box).toHaveText(option);
}

/** Open a product page and add it to the cart with the given quantity. */
export async function addToCart(page: Page, product: Product, qty = 1) {
  await page.goto(`/p/${product.slug}`);
  await expect(page.getByRole("heading", { level: 1, name: product.name })).toBeVisible();
  if (qty > 1) await pick(page, "Quantity", String(qty));
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("button", { name: "Added to cart" })).toBeVisible();
}

/** The cart badge in the header, read by its accessible label. */
export const cartBadge = (page: Page) => page.getByRole("banner").getByRole("link", { name: /^Cart/ });
