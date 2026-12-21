import { cn } from "@/lib/cn";

interface JsonLdProps {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function SectionEyebrow({
  index,
  label,
  className,
}: {
  index?: string;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_10px_rgba(196,255,14,0.8)]" />
      {index ? <span className="text-lime">{index}</span> : null}
      {index ? <span className="text-white/25">—</span> : null}
      <span>{label}</span>
    </div>
  );
}
