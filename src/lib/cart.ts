"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// The cart stores ids and quantities only. Prices are always re-read from the
// catalogue (and re-checked by the checkout API), so a stale or edited
// localStorage entry can never change what a customer pays.
import { MAX_QTY, type CartLine } from "./cart-shared";
export { MAX_QTY, type CartLine };

type CartState = {
  lines: CartLine[];
  add: (id: number, qty?: number) => void;
  setQty: (id: number, qty: number) => void;
  remove: (id: number) => void;
  clear: () => void;
};


export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (id, qty = 1) =>
        set((s) => {
          const line = s.lines.find((l) => l.id === id);
          if (line) {
            return { lines: s.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l)) };
          }
          return { lines: [...s.lines, { id, qty: Math.min(MAX_QTY, qty) }] };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.id !== id) : s.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
        })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "legend-store-cart", version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);
