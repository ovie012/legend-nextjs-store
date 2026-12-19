import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-bold">We could not find that page</h1>
      <p className="mt-2 text-stone-600">It may have moved, or the product is no longer sold.</p>
      <Link href="/search" className="mt-6 inline-block rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white">Search the shop</Link>
    </div>
  );
}
