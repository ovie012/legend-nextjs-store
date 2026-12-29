# Legend Store: a Next.js storefront for 50,000 products

A demo e-commerce frontend built with **Next.js 16 (App Router, Cache Components)**, React 19, TypeScript, Tailwind CSS 4 and Zustand. It is a portfolio project, not a live business: no real orders or payments are taken.

**Live:** https://legend-nextjs-store.vercel.app

## What it does

- **12 departments, 50,000 products.** The catalogue is generated from each product's id (seeded PRNG), so a lookup is O(1) with no database and no large array in memory.
- **Category pages** with crawlable path pagination (`/c/shoes`, `/c/shoes/2`, ...).
- **Product pages** with price, stock, rating, related products and add to cart.
- **Search, sort and price filters** at `/search` (server-rendered per request).
- **Persistent cart** (Zustand + localStorage) that stores only ids and quantities.
- **Checkout** with field validation, loading, error and success states, and a server route that re-prices every line and checks stock. Phone `08000000000` simulates a payment-provider failure.
- **Store assistant**: an AI chat that searches the catalogue, reads the cart and adds products after the shopper approves. See below.

## Rendering and performance

| Page | Strategy |
| --- | --- |
| Home, departments, pages 2 and 3 of each department | Prerendered at build |
| 200 best-selling products | Prerendered at build |
| The other 49,800 products, deeper department pages | App Shell served instantly, page rendered on first visit, then cached (ISR with Cache Components) |
| Search and filters | Streamed per request inside `<Suspense>` with a skeleton |
| Cart and checkout | Static shell, client components |

- The build prerenders 263 pages in about 2 seconds, whatever the catalogue size.
- Product art is inline SVG with a fixed aspect ratio: no image requests and no layout shift.
- Only the cart, add-to-cart, checkout and the store assistant are client components. The assistant's button is all that loads with the page; its chat code downloads on the first click.

## Store assistant

The chat uses [AI Connect](https://github.com/tensorpass/aiconnect), TensorPass's open source SDK. Each answer runs on the shopper's own AI account, so the store holds no AI provider key and pays nothing per answer.

- **No backend.** The three tools (`search_products`, `view_cart`, `add_to_cart`) run in the browser, on the same catalogue, cart and pricing functions as the rest of the store.
- **The shopper approves every change.** Adding to the cart shows a card with the product, quantity and price first. "Always approve in this chat" is the shopper's own choice.
- **Real products only.** The product cards under an answer are read from the catalogue by id, not from the AI's text.
- **Try it without an account.** New shoppers get 3 free answers in 24 hours from TensorPass, then an invitation to sign in or use their own AI. The site key behind this is public and works only for this shop's address and localhost; set `NEXT_PUBLIC_TENSORPASS_SITE_KEY` to use your own.

## Technical SEO

- Per-page `title`, `description` and **canonical URL** through `generateMetadata`.
- **Product** (Offer, AggregateRating, Brand) and **BreadcrumbList** JSON-LD.
- **Split sitemaps** (`/sitemap/0.xml` for pages, `/sitemap/1.xml` and `/sitemap/2.xml` for 25,000 products each) listed in `robots.txt`.
- Search and filter URLs are `noindex, follow`, so filter combinations never become duplicate indexed pages; cart, checkout and API are disallowed.
- **Real 404 status codes:** with Cache Components the shell streams with a 200 before a page knows a slug is wrong, so `src/proxy.ts` validates product and department slugs first (pure arithmetic, no data fetch) and answers 404. `/c/<dept>/1` redirects (308) to `/c/<dept>`.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Set `NEXT_PUBLIC_SITE_URL` to the deployed origin so canonical URLs, JSON-LD and sitemaps use it.

## Tests

End-to-end tests use [Playwright](https://playwright.dev) in TypeScript and run on desktop Chrome and a mobile (Pixel 7) viewport. They run against a production build (`next build` + `next start`), and GitHub Actions runs them on every push and pull request.

```bash
npx playwright install chromium   # once
npm run test:e2e                  # build, start and test locally
npm run test:e2e:ui               # watch mode with the Playwright UI
npm run test:e2e:live             # same tests against the live Vercel site
```

What they cover (`e2e/`):

- **browse.spec.ts**: home page, departments and pagination, product pages, header search, empty search results, price filters with sorting.
- **cart.spec.ts**: add to cart, header count, delivery fee and the free-delivery threshold, quantity changes, removing items, the cart surviving a reload, sold-out products.
- **checkout.spec.ts**: a successful order, field-level validation errors, a failed payment, and a network error followed by a retry (the request is blocked with `page.route`). The cart must never be lost.
- **api.spec.ts**: the checkout API re-prices every order on the server (a fake price sent by the browser is ignored), rejects malformed and empty carts, returns field errors, and refuses to sell more than is in stock.
- **seo.spec.ts**: titles, canonicals and Product JSON-LD, breadcrumbs, real 404 status codes for unknown products and pages, the `/c/x/1` redirect, noindex on search, robots.txt and sitemaps.

- **dropdown.spec.ts**: the custom dropdown by mouse and keyboard, filters and checkout values reaching the server, quantity limited to stock, and redirects from old product names.
- **assistant.spec.ts**: the assistant's search results, adding to the cart with and without approval, sold-out products, and the chat code loading only on demand. A pretend AI Wallet plays the AI's replies, so the tests need no AI account.

Test data comes from the same deterministic catalogue the app uses (`e2e/catalog.ts`), so no product names or prices are hard-coded.

## Structure

```
src/
  app/            routes: /, /c/[category], /c/[category]/[page], /p/[slug], /search, /cart, /checkout, /api/checkout, sitemap, robots
  components/     ProductCard, ProductImage, Header, Breadcrumbs, CategoryListing, AddToCart, CartButton, StoreAssistant
  lib/            catalog (data + search), cart (Zustand store), pricing (shared by cart and checkout API), assistant-tools
  proxy.ts        slug validation for real 404s
e2e/              Playwright end-to-end tests
```

Built by Emonefe Ovie Ezekiel (github.com/ovie012).
