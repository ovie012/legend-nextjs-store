import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Header } from "@/components/Header";
import { StoreAssistant } from "@/components/StoreAssistant";
import { SITE_URL } from "@/lib/catalog";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Legend Store: 50,000 products, delivered across Nigeria", template: "%s | Legend Store" },
  description: "A fast Next.js storefront demo with 50,000 products, category browsing, search, filters, a persistent cart and checkout.",
  openGraph: { type: "website", siteName: "Legend Store", locale: "en_NG" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white font-sans text-stone-900">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
        <Header />
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-stone-200 px-4 pb-24 pt-8 text-center text-xs text-stone-500">
          Legend Store is a portfolio demo by Emonefe Ovie Ezekiel. No real orders are taken.
        </footer>
        <StoreAssistant />
      </body>
    </html>
  );
}
