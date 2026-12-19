// Product artwork drawn as inline SVG from the product's id. No image
// requests, no licensing questions, and a fixed aspect ratio so nothing
// shifts while the page loads (zero CLS from images).
export function ProductImage({ id, hue, name, className = "" }: { id: number; hue: number; name: string; className?: string }) {
  const shape = id % 3;
  const initials = name
    .split(" ")
    .slice(-2)
    .map((w) => w[0])
    .join("");
  return (
    <svg viewBox="0 0 400 500" role="img" aria-label={name} className={`aspect-[4/5] w-full rounded-xl ${className}`}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={`hsl(${hue} 70% 88%)`} />
          <stop offset="1" stopColor={`hsl(${(hue + 30) % 360} 60% 72%)`} />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#g${id})`} />
      {shape === 0 && <circle cx="200" cy="230" r="120" fill={`hsl(${hue} 55% 45% / 0.25)`} />}
      {shape === 1 && <rect x="90" y="120" width="220" height="220" rx="40" fill={`hsl(${hue} 55% 45% / 0.25)`} />}
      {shape === 2 && <path d="M200 100 L330 340 L70 340 Z" fill={`hsl(${hue} 55% 45% / 0.25)`} />}
      <text x="200" y="250" textAnchor="middle" dominantBaseline="middle" fontSize="88" fontWeight="700" fill={`hsl(${hue} 50% 25%)`} fontFamily="system-ui, sans-serif">
        {initials}
      </text>
    </svg>
  );
}
