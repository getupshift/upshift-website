import {
  PRODUCT_STATUS_META,
  type ProductStatus,
} from "@/lib/products-shared";
import { cn } from "@/lib/cn";

export function ProductStatusBadge({
  status,
  className,
  showTooltip = false,
}: {
  status: ProductStatus;
  className?: string;
  showTooltip?: boolean;
}) {
  const meta = PRODUCT_STATUS_META[status] ?? PRODUCT_STATUS_META.coming_soon;

  return (
    <span
      title={showTooltip ? meta.description : undefined}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em]",
        meta.badgeClass,
        className
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        {status === "live" ? (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        ) : null}
        <span className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", meta.dotClass)} />
      </span>
      {meta.label}
    </span>
  );
}
