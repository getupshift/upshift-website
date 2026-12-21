import { cn } from "@/lib/cn";

interface BrandMarkProps {
  className?: string;
  /** Desired height in pixels; width scales proportionally to exact 170:63 (2.7:1) ratio. */
  height?: number;
  /** Deprecated alias kept for convenience — maps to approximate icon box size. */
  size?: number;
  monochrome?: boolean;
  decorative?: boolean;
}

/**
 * Official UPSHIFT italic geometric UP monogram with integrated bent shift arrow.
 * Vector-traced directly from the supplied brand logo (exact #D1F033 chartreuse).
 */
export const UPSHIFT_RIBBON_PATH =
  "M 18.8 4.0 L 40.0 4.0 L 27.9 35.0 C 26.2 39.6 28.4 44.0 33.8 44.0 L 47.6 44.0 C 54.0 44.0 58.6 41.2 61.2 36.2 L 71.8 11.4 C 74.0 6.5 78.2 4.0 84.2 4.0 L 146.5 4.0 C 160.2 4.0 168.4 13.4 166.0 26.2 C 163.5 39.8 153.2 49.8 139.2 50.0 L 116.5 50.0 L 125.4 36.6 L 132.8 36.2 C 138.8 35.8 143.0 31.2 143.0 25.8 C 143.0 21.4 139.8 19.0 134.8 19.0 L 93.4 19.0 C 91.6 19.0 90.4 20.0 89.6 21.8 L 81.8 41.4 C 77.6 51.8 68.4 59.0 54.6 59.0 L 24.4 59.0 C 9.8 59.0 1.6 49.6 5.2 36.8 Z";

export const UPSHIFT_ARROW_PATH =
  "M 78.4 59.0 L 84.2 44.4 L 98.8 33.8 L 94.8 28.0 L 125.8 28.0 L 112.4 50.2 L 108.2 46.0 L 99.0 53.2 L 96.4 59.0 Z";

export function BrandMark({
  className,
  height,
  size = 28,
  monochrome = false,
  decorative = true,
}: BrandMarkProps) {
  const h = height ?? Math.max(16, Math.round(size * 0.72));
  const w = Math.round((h * 170) / 63);

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 170 63"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "UPSHIFT logo"}
    >
      <path
        d={UPSHIFT_RIBBON_PATH}
        fill={monochrome ? "currentColor" : "#D1F033"}
      />
      <path
        d={UPSHIFT_ARROW_PATH}
        fill={monochrome ? "currentColor" : "#D1F033"}
      />
    </svg>
  );
}
