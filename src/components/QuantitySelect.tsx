import { MAX_QTY } from "@/lib/cart-shared";
import { Select } from "./Select";

type QuantitySelectProps = { label: string; qty: number; stock: number; onChange: (qty: number) => void; className?: string };

/** Offers only what is in stock, but still shows a larger quantity already in the cart. */
export function QuantitySelect({ label, qty, stock, onChange, className }: QuantitySelectProps) {
  const most = Math.max(qty, Math.min(MAX_QTY, stock));
  const options = Array.from({ length: most }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }));
  return <Select label={label} hideLabel options={options} value={String(qty)} onChange={(v) => onChange(Number(v))} className={className} />;
}
