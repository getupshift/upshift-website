import Link from "next/link";
import { ArrowRight, Layers, Sparkles, Workflow } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import {
  DIVISION_META,
  SPECIALIZED_DIVISIONS,
  type SpecializedDivisionId,
} from "@/lib/divisions";
import { cn } from "@/lib/cn";

const DIVISION_ICONS: Record<SpecializedDivisionId, typeof Layers> = {
  studio: Layers,
  automate: Workflow,
  ai: Sparkles,
};

export function EcosystemGatewaySection() {
  return (
    <section
      id="choose-division"
      aria-label="Choose an UPSHIFT division"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050505] py-14 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(209,240,51,0.08)_0%,transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] border border-white/[0.11] bg-[#0a0c0b] p-5 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/65 to-transparent"
            />
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime">
                  The UPSHIFT Ecosystem
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold text-ink sm:text-xl">
                  Choose where to start
                </h2>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                03 Divisions
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {SPECIALIZED_DIVISIONS.map((id, idx) => {
                const meta = DIVISION_META[id];
                const Icon = DIVISION_ICONS[id];
                const isAutomate = id === "automate";
                const isLightDiv = meta.theme === "light";

                return (
                  <Link
                    key={id}
                    href={meta.href}
                    className={cn(
                      "group flex items-center justify-between gap-4 rounded-2xl border p-4 transition-all duration-200",
                      isAutomate
                        ? "border-[#C8D4BD] bg-[#E8EFE1] text-[#111A14] hover:border-[#121C15] hover:shadow-[0_12px_30px_-20px_rgba(209,240,51,0.5)]"
                        : isLightDiv
                          ? "border-slate-200 bg-white text-slate-950 hover:border-[#D1F033] hover:shadow-[0_12px_30px_-20px_rgba(209,240,51,0.45)]"
                          : "border-white/[0.11] bg-[#101311] text-ink hover:border-lime/55 hover:bg-[#141715]"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                          isAutomate
                            ? "border-[#121C15]/15 bg-[#121C15] text-[#D1F033]"
                            : isLightDiv
                              ? "border-[#D8E79A] bg-[#F5FBE0] text-[#354400]"
                              : "border-lime/30 bg-lime/[0.08] text-lime"
                        )}
                      >
                        <Icon size={18} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "font-mono text-[10px]",
                              isAutomate
                                ? "text-[#3D5200]"
                                : isLightDiv
                                  ? "text-slate-400"
                                  : "text-lime"
                            )}
                          >
                            0{idx + 1}
                          </span>
                          <p className="truncate font-display text-[15px] font-semibold">
                            {meta.name}
                          </p>
                        </div>
                        <p
                          className={cn(
                            "truncate text-xs",
                            isAutomate
                              ? "text-[#425448]"
                              : isLightDiv
                                ? "text-slate-600"
                                : "text-ink-muted"
                          )}
                        >
                          {meta.menuDescription}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      size={16}
                      className={cn(
                        "shrink-0 transition-transform group-hover:translate-x-1",
                        isAutomate
                          ? "text-[#425448] group-hover:text-[#111A14]"
                          : isLightDiv
                            ? "text-slate-400 group-hover:text-[#354400]"
                            : "text-ink-muted group-hover:text-lime"
                      )}
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
