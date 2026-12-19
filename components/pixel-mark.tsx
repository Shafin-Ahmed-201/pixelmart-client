// PixelMark — the teal tile with four colored pixels used as the PixelMart logo.
export default function PixelMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="4" fill="#005c55" />
      <rect x="5" y="5" width="7" height="7" fill="#ffffff" />
      <rect x="16" y="5" width="7" height="7" fill="#a3faef" />
      <rect x="5" y="16" width="7" height="7" fill="#fd651e" />
      <rect x="16" y="16" width="7" height="7" fill="#ffffff" />
    </svg>
  );
}
