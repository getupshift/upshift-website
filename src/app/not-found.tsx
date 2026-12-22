import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[90svh] items-center justify-center overflow-hidden bg-[#050505] px-5 pb-20 pt-28 sm:px-8 sm:pb-24 sm:pt-36">
      {/* Subtle grid & radial ambient glow */}
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_65%_60%_at_50%_50%,#000_25%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.12)_0%,transparent_66%)]"
      />

      <div className="relative z-10 mx-auto max-w-2xl text-center">
        {/* Lightweight animated UP beacon */}
        <div className="mx-auto mb-8 flex h-16 w-28 items-center justify-center rounded-2xl border border-lime/35 bg-[#0b0e0b] shadow-[0_0_32px_rgba(209,240,51,0.15)]">
          <BrandMark height={24} className="animate-pulse-slow" />
        </div>

        {/* Expressive 404 typography */}
        <p
          aria-hidden="true"
          className="font-display text-[clamp(5.5rem,18vw,11.5rem)] font-bold leading-[0.86] tracking-[-0.06em] text-transparent [background-image:linear-gradient(180deg,#f5f7f2_0%,rgba(245,247,242,0.18)_100%)] [background-clip:text] [-webkit-background-clip:text]"
        >
          404
        </p>

        <h1 className="mt-6 font-display text-[clamp(1.85rem,4vw,2.85rem)] font-semibold tracking-[-0.03em] text-ink">
          Looks Like You&apos;ve Taken a Wrong Turn.
        </h1>

        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-ink-muted sm:text-base">
          The page you&apos;re looking for doesn&apos;t exist, has moved, or
          might have taken a different direction.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <Link
            href="/"
            className="btn-lime inline-flex w-full items-center justify-center gap-2 rounded-full bg-lime px-7 py-3.5 text-sm font-semibold text-[#050505] sm:w-auto"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/services"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/[0.15] bg-white/[0.03] px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:border-lime/45 hover:text-lime sm:w-auto"
          >
            Explore Our Services
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* Quick Recovery Links */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-subtle">
          <Link href="/work" className="transition-colors hover:text-lime">
            Work
          </Link>
          <Link href="/about" className="transition-colors hover:text-lime">
            About
          </Link>
          <Link href="/insights" className="transition-colors hover:text-lime">
            Insights
          </Link>
          <Link href="/contact" className="transition-colors hover:text-lime">
            Contact
          </Link>
        </div>
      </div>
    </section>
  );
}
