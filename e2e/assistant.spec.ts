import { expect, test, type Page } from "@playwright/test";
import { cheapProduct, naira, soldOutProduct } from "./catalog";
import { cartBadge } from "./fixtures";

// A pretend AI Wallet stands in for the shopper's own AI account, so these
// tests need no account and cost nothing. It plays back the replies each test
// gives it; the tools, the cart and the approval card are the real ones.
type Reply = { text: string } | { tool: string; args: Record<string, unknown> };
type Played = Window & { sentToAi: string[] };

async function playWallet(page: Page, replies: Reply[]) {
  await page.addInitScript((script) => {
    const sent: string[] = [];
    let step = 0;
    Object.assign(window, {
      sentToAi: sent,
      aiwallet: {
        isAIWallet: true,
        host: "extension",
        onLink: () => () => undefined,
        request: async (method: string, params: { messages: unknown[] }, onEvent?: (e: unknown) => void) => {
          if (method === "status" || method === "connect") return { connected: true, providerName: "Claude", model: "test" };
          if (method !== "chat") return {};
          sent.push(JSON.stringify(params.messages.at(-1)));
          const reply = script[step++];
          onEvent?.({ kind: "start", providerName: "Claude", model: "test" });
          if ("tool" in reply) {
            const toolCalls = [{ id: `call${step}`, name: reply.tool, arguments: reply.args }];
            return { message: { role: "assistant", content: "", toolCalls }, finishReason: "toolCalls", model: "test" };
          }
          onEvent?.({ kind: "text", delta: reply.text });
          return { message: { role: "assistant", content: reply.text }, finishReason: "stop", model: "test" };
        },
      },
    });
  }, replies);
}

async function ask(page: Page, question: string) {
  await page.goto("/");
  await page.getByRole("button", { name: "Ask the store assistant" }).click();
  const chat = page.getByRole("dialog", { name: "Store assistant" });
  await chat.getByRole("textbox").fill(question);
  await chat.getByRole("button", { name: "Send", exact: true }).click();
  return chat;
}

const lastSent = (page: Page) => page.evaluate(() => (window as unknown as Played).sentToAi.at(-1) ?? "");

test.describe("Store assistant", () => {
  test("shows the products a search found, with links to their pages", async ({ page }) => {
    await playWallet(page, [
      { tool: "search_products", args: { query: "linen shirt", department: "shirts", max_price: 20_000 } },
      { text: "Here are some linen shirts." },
    ]);
    const chat = await ask(page, "A linen shirt under 20,000");
    await expect(chat.getByText("Here are some linen shirts.")).toBeVisible();
    const cards = chat.getByRole("list", { name: "Products found" }).getByRole("link");
    await expect(cards).toHaveCount(5);
    await expect(cards.first()).toContainText(/Linen Shirt/);
    await cards.first().click();
    await expect(page).toHaveURL(/\/p\/.*linen-shirt/);
    await expect(chat).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Linen Shirt");

    // The conversation is still there when the shopper opens the chat again.
    await page.getByRole("button", { name: "Open the chat" }).click();
    await expect(chat.getByText("Here are some linen shirts.")).toBeVisible();
  });

  test("adds to the cart only after the shopper approves", async ({ page }) => {
    await playWallet(page, [
      { tool: "add_to_cart", args: { product_id: cheapProduct.id, quantity: 2 } },
      { text: "Added." },
    ]);
    const chat = await ask(page, "Add two of those");
    await expect(chat.getByText(`Add 2 × ${cheapProduct.name} (${naira(cheapProduct.price)} each) to your cart?`)).toBeVisible();
    await expect(cartBadge(page)).toContainText("0");
    await chat.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(chat.getByText("Added.", { exact: true })).toBeVisible();
    await expect(cartBadge(page)).toContainText("2");
  });

  test("leaves the cart alone when the shopper declines", async ({ page }) => {
    await playWallet(page, [
      { tool: "add_to_cart", args: { product_id: cheapProduct.id } },
      { text: "No problem." },
    ]);
    const chat = await ask(page, "Add it");
    await chat.getByRole("button", { name: /Decline|Deny/ }).click();
    await expect(chat.getByText("No problem.")).toBeVisible();
    await expect(cartBadge(page)).toContainText("0");
  });

  test("tells the AI when a product is sold out, and adds nothing", async ({ page }) => {
    await playWallet(page, [
      { tool: "add_to_cart", args: { product_id: soldOutProduct.id } },
      { text: "Sorry, that one is gone." },
    ]);
    const chat = await ask(page, "Add it");
    await chat.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(chat.getByText("Sorry, that one is gone.")).toBeVisible();
    expect(await lastSent(page)).toContain("is sold out");
    await expect(cartBadge(page)).toContainText("0");
  });

  test("does not download the chat until the shopper opens it", async ({ page }) => {
    let scripts = 0;
    page.on("request", (r) => { if (r.resourceType() === "script") scripts++; });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const before = scripts;
    await page.getByRole("button", { name: "Ask the store assistant" }).click();
    await expect(page.getByRole("dialog", { name: "Store assistant" })).toBeVisible();
    expect(scripts).toBeGreaterThan(before);
  });
});
