// Shared by the browser cart and the checkout API (no "use client" here,
// so the server gets real values, not client references).
export type CartLine = { id: number; qty: number };
export const MAX_QTY = 10;
