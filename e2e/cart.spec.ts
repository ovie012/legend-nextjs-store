import { expect, test } from "@playwright/test";
import { cheapProduct, DELIVERY_FEE, FREE_DELIVERY_FROM, naira, otherProduct, soldOutProduct } from "./catalog";
import { addToCart, cartBadge } from "./fixtures";

test.describe("Cart", () => {
  test("starts empty", async ({ page }) => {
    await page.goto("/cart");
    await expect(page.getByText("Your cart is empty.")).toBeVisible();
    await expect(cartBadge(page)).toContainText("0");
  });

  test("adding a product updates the header count and the cart page", async ({ page }) => {
    await addToCart(page, cheapProduct, 2);
    await expect(cartBadge(page)).toContainText("2");

    await page.goto("/cart");
    const line = page.getByRole("listitem").filter({ has: page.getByRole("link", { name: cheapProduct.name }) });
    await expect(line).toBeVisible();
    await expect(line).toContainText(naira(cheapProduct.price * 2));
  });

  test("charges delivery under the free-delivery threshold and shows how much is left", async ({ page }) => {
    await addToCart(page, cheapProduct, 1);
    await page.goto("/cart");
    const summary = page.getByRole("complementary");
    await expect(summary).toContainText(`Add ${naira(FREE_DELIVERY_FROM - cheapProduct.price)} more for free Lagos delivery.`);
    await expect(summary.getByRole("definition").nth(1)).toHaveText(naira(DELIVERY_FEE));
    await expect(summary.getByRole("definition").nth(2)).toHaveText(naira(cheapProduct.price + DELIVERY_FEE));
  });

  test("changing quantity re-prices the cart and can unlock free delivery", async ({ page }) => {
    await addToCart(page, cheapProduct, 1);
    await page.goto("/cart");
    await page.getByLabel(`Quantity for ${cheapProduct.name}`).selectOption("10");
    const summary = page.getByRole("complementary");
    const subtotal = cheapProduct.price * 10;
    await expect(summary.getByRole("definition").first()).toHaveText(naira(subtotal));
    if (subtotal >= FREE_DELIVERY_FROM) {
      await expect(summary.getByRole("definition").nth(1)).toHaveText("Free");
      await expect(summary).not.toContainText("more for free Lagos delivery");
    }
    await expect(cartBadge(page)).toContainText("10");
  });

  test("removing the last item shows the empty state", async ({ page }) => {
    await addToCart(page, cheapProduct);
    await addToCart(page, otherProduct);
    await page.goto("/cart");
    await expect(page.getByRole("button", { name: "Remove" })).toHaveCount(2);
    await page.getByRole("button", { name: "Remove" }).first().click();
    await page.getByRole("button", { name: "Remove" }).click();
    await expect(page.getByText("Your cart is empty.")).toBeVisible();
  });

  test("the cart survives a page reload", async ({ page }) => {
    await addToCart(page, cheapProduct, 3);
    await page.reload();
    await expect(cartBadge(page)).toContainText("3");
  });

  test("a sold-out product cannot be added", async ({ page }) => {
    await page.goto(`/p/${soldOutProduct.slug}`);
    await expect(page.getByText("Sold out. Check back soon.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Add to cart" })).toHaveCount(0);
  });
});
