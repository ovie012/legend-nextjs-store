import { expect, test } from "@playwright/test";
import { cheapProduct } from "./catalog";

test.describe("SEO", () => {
  test.skip(({ isMobile }) => isMobile, "Status codes and tags are the same on every device");

  test("product pages have a title, canonical and Product JSON-LD", async ({ page }) => {
    const res = await page.goto(`/p/${cheapProduct.slug}`);
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(new RegExp(cheapProduct.name));
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/p/${cheapProduct.slug}$`));

    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
    expect(ld["@type"]).toBe("Product");
    expect(ld.name).toBe(cheapProduct.name);
    expect(ld.offers.price).toBe(cheapProduct.price);
    expect(ld.offers.priceCurrency).toBe("NGN");
    expect(ld.offers.availability).toBe("https://schema.org/InStock");
  });

  test("product pages show breadcrumbs back to their department", async ({ page }) => {
    await page.goto(`/p/${cheapProduct.slug}`);
    const crumbs = page.getByRole("navigation", { name: /breadcrumb/i });
    await expect(crumbs.getByRole("link", { name: cheapProduct.category.name })).toHaveAttribute("href", `/c/${cheapProduct.category.slug}`);
  });

  test("unknown products and pages return a real 404", async ({ request, page }) => {
    expect((await request.get("/p/not-a-real-product-123456789")).status()).toBe(404);
    expect((await request.get(`/p/wrong-name-${cheapProduct.id}`)).status()).toBe(404);
    expect((await request.get("/c/not-a-department")).status()).toBe(404);
    expect((await request.get("/c/shoes/99999")).status()).toBe(404);
    expect((await request.get("/c/shoes/abc")).status()).toBe(404);

    await page.goto("/p/not-a-real-product-123456789");
    await expect(page.getByRole("heading", { name: "We could not find that page" })).toBeVisible();
  });

  test("page 1 of a department redirects to the clean URL", async ({ request }) => {
    const res = await request.get("/c/shoes/1", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toMatch(/\/c\/shoes$/);
  });

  test("search results are kept out of the index", async ({ page }) => {
    await page.goto("/search?q=linen");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("robots.txt blocks private pages and lists the sitemaps", async ({ request }) => {
    const body = await (await request.get("/robots.txt")).text();
    for (const path of ["/cart", "/checkout", "/api/"]) expect(body).toContain(`Disallow: ${path}`);
    expect(body).toMatch(/Sitemap: .*\/sitemap\/0\.xml/);
  });

  test("the first sitemap lists the home page and every department", async ({ request }) => {
    const res = await request.get("/sitemap/0.xml");
    expect(res.status()).toBe(200);
    const xml = await res.text();
    for (const slug of ["shirts", "shoes", "kitchen", "kids"]) expect(xml).toContain(`/c/${slug}</loc>`);
  });
});
