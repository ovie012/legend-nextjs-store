import { expect, test } from "@playwright/test";
import { cheapProduct } from "./catalog";

test.describe("Browsing", () => {
  test("home page shows the hero, all 12 departments and best sellers", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("50,000 products");
    const departments = page.getByRole("region", { name: "Shop by department" }).getByRole("link");
    await expect(departments).toHaveCount(12);
    await expect(page.getByRole("region", { name: "Best sellers" }).getByRole("listitem")).toHaveCount(8);
  });

  test("a department lists 24 products and paginates", async ({ page }) => {
    await page.goto("/c/shoes");
    await expect(page.getByRole("heading", { level: 1, name: "Shoes" })).toBeVisible();
    const grid = page.locator("main ul.grid").first();
    await expect(grid.getByRole("listitem")).toHaveCount(24);

    const pagination = page.getByRole("navigation", { name: "Pagination" });
    await expect(pagination).toContainText("Page 1 of");
    await pagination.getByRole("link", { name: "Next" }).click();
    await expect(page).toHaveURL(/\/c\/shoes\/2$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("page 2");
    await expect(page.getByRole("navigation", { name: "Pagination" }).getByRole("link", { name: "Previous" })).toBeVisible();
  });

  test("clicking a product card opens its product page", async ({ page }) => {
    await page.goto("/c/bags");
    const firstCard = page.locator("main ul.grid").first().getByRole("link").first();
    const name = await firstCard.getByRole("heading", { level: 3 }).innerText();
    await firstCard.click();
    await expect(page).toHaveURL(/\/p\/[a-z0-9-]+-\d+$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  });

  test("the header search box finds products", async ({ page }) => {
    const word = cheapProduct.name.split(" ").at(-1)!;
    await page.goto("/");
    const search = page.getByRole("searchbox", { name: "Search 50,000 products" });
    await search.fill(word);
    await search.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/search\\?q=${word}`));
    await expect(page.getByRole("status")).toContainText(`results for "${word}"`);
    await expect(page.locator("main ul.grid").first().getByRole("listitem").first()).toBeVisible();
  });

  test("search shows a helpful empty state", async ({ page }) => {
    await page.goto("/search?q=zzzznotaproduct");
    await expect(page.getByText("No products match those filters.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Clear all filters" })).toHaveAttribute("href", "/search");
  });

  test("price filters and sorting work together", async ({ page }) => {
    await page.goto("/search?category=watches&sort=price-asc&min=30000&max=60000");
    await expect(page.getByRole("status")).toContainText("between ₦30,000 and ₦60,000");
    const prices = await page
      .locator("main ul.grid")
      .first()
      .locator("li p.text-sm > span.font-semibold")
      .allInnerTexts();
    const values = prices.map((p) => Number(p.replace(/[^\d]/g, "")));
    expect(values.length).toBeGreaterThan(0);
    for (const v of values) expect(v).toBeGreaterThanOrEqual(30_000);
    for (const v of values) expect(v).toBeLessThanOrEqual(60_000);
    expect(values).toEqual([...values].sort((a, b) => a - b));
  });
});
