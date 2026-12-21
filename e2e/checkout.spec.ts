import { expect, test, type Page } from "@playwright/test";
import { cheapProduct, validCustomer } from "./catalog";
import { addToCart, cartBadge } from "./fixtures";

// Next.js adds its own empty role="alert" route announcer, so read the
// form's message from inside <main>.
const formAlert = (page: Page) => page.getByRole("main").getByRole("alert");

async function fillCheckout(page: Page, overrides: Partial<typeof validCustomer> = {}) {
  const c = { ...validCustomer, ...overrides };
  await page.getByLabel("Full name").fill(c.name);
  await page.getByLabel("Email").fill(c.email);
  await page.getByLabel("Phone").fill(c.phone);
  await page.getByLabel("Delivery address").fill(c.address);
}

test.describe("Checkout", () => {
  test.beforeEach(async ({ page }) => {
    await addToCart(page, cheapProduct, 2);
    await page.goto("/checkout");
    await expect(page.getByRole("button", { name: "Place order" })).toBeVisible();
  });

  test("places an order and clears the cart", async ({ page }) => {
    await fillCheckout(page);
    await page.getByRole("button", { name: "Place order" }).click();
    await expect(page.getByRole("heading", { name: /^Order LS-[A-Z0-9]+ placed$/ })).toBeVisible();
    await expect(cartBadge(page)).toContainText("0");
  });

  test("shows a message under each invalid field and keeps the cart", async ({ page }) => {
    await fillCheckout(page, { name: "A", email: "not-an-email", phone: "12345", address: "short" });
    await page.getByRole("button", { name: "Place order" }).click();
    await expect(formAlert(page)).toHaveText("Please fix the highlighted fields.");
    await expect(page.getByLabel("Full name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await expect(page.getByText("Enter a Nigerian phone number, e.g. 0803 123 4567.")).toBeVisible();
    await expect(page.getByText("Enter a full delivery address.")).toBeVisible();
    await expect(cartBadge(page)).toContainText("2");
  });

  test("a payment failure is explained and nothing is lost", async ({ page }) => {
    // The demo API treats this phone number as a failed payment.
    await fillCheckout(page, { phone: "0800 000 0000" });
    await page.getByRole("button", { name: "Place order" }).click();
    await expect(formAlert(page)).toContainText("Nothing was charged and your cart is saved");
    await expect(page.getByRole("button", { name: "Place order" })).toBeEnabled();
    await expect(cartBadge(page)).toContainText("2");
  });

  test("a network error is explained and the form can be retried", async ({ page }) => {
    await page.route("**/api/checkout", (route) => route.abort("internetdisconnected"));
    await fillCheckout(page);
    await page.getByRole("button", { name: "Place order" }).click();
    await expect(formAlert(page)).toContainText("We could not reach the server");

    await page.unroute("**/api/checkout");
    await page.getByRole("button", { name: "Place order" }).click();
    await expect(page.getByRole("heading", { name: /^Order LS-/ })).toBeVisible();
  });
});
