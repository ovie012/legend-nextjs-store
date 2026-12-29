import { expect, test } from "@playwright/test";
import { getProduct, TOTAL_PRODUCTS } from "../src/lib/catalog";
import { cheapProduct, lowStockProduct } from "./catalog";
import { addToCart, pick } from "./fixtures";

test.describe("Dropdowns", () => {
  test("search filters are sent with the form", async ({ page }) => {
    await page.goto("/search?q=leather");
    await pick(page, "Department", "Watches");
    await pick(page, "Sort by", "Price: high to low");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page).toHaveURL(/q=leather&category=watches&sort=price-desc/);
    await expect(page.getByRole("combobox", { name: "Department" })).toHaveText("Watches");
  });

  test("clearing the filters also clears the fields", async ({ page }) => {
    await page.goto("/search?q=zzzznotaproduct&category=bags");
    await page.getByRole("link", { name: "Clear all filters" }).click();
    await expect(page.getByRole("combobox", { name: "Department" })).toHaveText("All departments");
    await expect(page.getByRole("textbox", { name: "Search", exact: true })).toHaveValue("");
  });

  test("works from the keyboard", async ({ page }) => {
    await page.goto("/search");
    const box = page.getByRole("combobox", { name: "Department" });
    const list = page.getByRole("listbox", { name: "Department" });
    await expect(async () => {
      await box.press("ArrowDown");
      await expect(list).toBeVisible({ timeout: 500 });
    }).toPass();
    await box.press("End");
    await box.press("Enter");
    await expect(box).toHaveText("Kids");
    await expect(list).toBeHidden();

    // Typing jumps to a match, and Escape leaves the value alone.
    await box.press("s");
    await box.press("p");
    await box.press("Escape");
    await expect(box).toHaveText("Kids");
    await box.press("s");
    await box.press("Tab");
    await expect(box).toHaveText("Shirts");
    await expect(box).not.toBeFocused();
  });

  test("clicking elsewhere closes the list", async ({ page }) => {
    await page.goto("/search");
    await page.getByRole("combobox", { name: "Sort by" }).click();
    const list = page.getByRole("listbox", { name: "Sort by" });
    await expect(list).toBeVisible();
    await page.getByRole("heading", { level: 1 }).click();
    await expect(list).toBeHidden();
  });

  test("the quantity list stops at what is in stock", async ({ page }) => {
    await page.goto(`/p/${lowStockProduct.slug}`);
    await page.getByRole("combobox", { name: "Quantity" }).click();
    await expect(page.getByRole("listbox", { name: "Quantity" }).getByRole("option")).toHaveCount(lowStockProduct.stock);
  });

  test("the chosen state and payment reach the checkout API", async ({ page }) => {
    await addToCart(page, cheapProduct);
    await page.goto("/checkout");
    await pick(page, "State", "Rivers");
    await page.getByRole("radio", { name: /^Card/ }).check();
    const request = page.waitForRequest("**/api/checkout");
    await page.getByRole("button", { name: "Place order" }).click();
    expect((await request).postDataJSON().customer).toMatchObject({ state: "Rivers", payment: "card" });
  });
});

test.describe("Product names", () => {
  test.skip(({ isMobile }) => isMobile, "Names and redirects are the same on every device");

  test("no product name repeats a word", () => {
    const repeated: string[] = [];
    for (let id = 1; id <= TOTAL_PRODUCTS; id++) {
      const words = getProduct(id)!.name.toLowerCase().split(/[\s-]+/);
      if (new Set(words).size < words.length) repeated.push(words.join(" "));
    }
    expect(repeated).toEqual([]);
  });

  test("an old link with a repeated word redirects to the new one", async ({ request }) => {
    let id = 1;
    while (!/^Bold Linen Shirt$/.test(getProduct(id)!.name)) id++;
    const res = await request.get(`/p/bold-linen-linen-shirt-${id}`, { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toMatch(new RegExp(`/p/bold-linen-shirt-${id}$`));
  });
});
