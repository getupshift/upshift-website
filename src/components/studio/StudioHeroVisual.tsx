import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Monitor, Smartphone } from "lucide-react";

export function StudioHeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[680px]">
      {/* Primary dark browser mockup */}
      <div className="overflow-hidden rounded-[22px] border border-white/[0.12] bg-[#0a0c0b] shadow-[0_32px_90px_-30px_rgba(0,0,0,0.9)]">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#101311] px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-lime/80" />
          </div>
          <div className="flex min-w-0 items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#060706] px-3 py-1 font-mono text-[10px] text-ink-subtle">
            <Monitor size={11} className="shrink-0 text-lime" />
            <span className="truncate">upshift-studio · flagship preview</span>
          </div>
          <span className="hidden rounded-full border border-lime/30 bg-lime/[0.08] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-lime sm:inline-block">
            Concept Study
          </span>
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#060706]">
          <Image
            src="/images/work/atelier-web.jpg"
            alt="Responsive dark-theme website interface showcase created by UPSHIFT Studio"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060706]/85 via-[#060706]/10 to-transparent"
          />
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime">
                Modular Studio Flagship
              </p>
              <p className="mt-1 font-display text-base font-semibold text-ink sm:text-lg">
                Editorial Grid · Responsive · Search-Ready
              </p>
            </div>
            <Link
              href="/work/atelier-flagship-web"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.2] bg-[#050505]/75 text-ink backdrop-blur-md transition-colors hover:border-lime hover:text-lime"
              aria-label="Inspect Modular Studio Flagship concept study"
            >
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      {/* Overlapping secondary device frame */}
      <div className="mt-4 grid gap-3 sm:mt-0 sm:grid-cols-2 sm:gap-4 sm:pt-4">
        <Link
          href="/work/velora-commerce-concept"
          className="group flex items-center gap-3 rounded-2xl border border-white/[0.1] bg-[#0e100f] p-3.5 transition-colors hover:border-lime/45"
        >
          <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/[0.08]">
            <Image
              src="/images/work/velora-commerce.jpg"
              alt="Hardware e-commerce concept study preview"
              fill
              sizes="80px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-lime">
              E-Commerce
            </p>
            <p className="truncate text-sm font-semibold text-ink">
              Hardware Store Concept
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.1] bg-[#0e100f] p-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-lime/25 bg-lime/[0.08] text-lime">
            <Smartphone size={20} />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-subtle">
              Responsive Craft
            </p>
            <p className="text-sm font-semibold text-ink">
              Desktop · Tablet · Mobile
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
