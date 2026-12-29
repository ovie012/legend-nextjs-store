import { NextResponse, type NextRequest } from "next/server";
import { categoryBySlug, getProductBySlug, PAGE_SIZE, productCountIn, renamedSlug } from "@/lib/catalog";

// With Cache Components the prerendered shell is sent before the page knows
// whether a slug exists, which would make unknown URLs answer 200 ("soft
// 404"). This check runs first and is pure arithmetic on the URL (no data
// fetch), so unknown products and pages get a real 404 status.
export function proxy(request: NextRequest) {
  const [, section, slug, page] = request.nextUrl.pathname.split("/");
  let valid = true;

  // /c/shoes/1 is the same page as /c/shoes: send one permanent redirect.
  if (section === "c" && slug && page === "1") {
    return NextResponse.redirect(new URL(`/c/${slug}`, request.url), 308);
  }

  if (section === "p") {
    const renamed = slug && !page ? renamedSlug(slug) : null;
    if (renamed) return NextResponse.redirect(new URL(`/p/${renamed}`, request.url), 308);
    valid = !!slug && !page && getProductBySlug(slug) !== null;
  } else if (section === "c") {
    const category = slug ? categoryBySlug.get(slug) : undefined;
    if (!category) valid = false;
    else if (page !== undefined) {
      const n = Number(page);
      valid = /^\d+$/.test(page) && n >= 2 && n <= Math.ceil(productCountIn(category) / PAGE_SIZE);
    }
  }

  if (valid) return NextResponse.next();
  // Rewriting to a path no route matches renders the app's not-found page
  // with a 404 status.
  return NextResponse.rewrite(new URL("/__not-found", request.url));
}

export const config = {
  matcher: ["/p/:path*", "/c/:path*"],
};
