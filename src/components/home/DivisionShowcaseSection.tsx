import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  GitBranch,
  Layers,
  MessageSquareText,
  PhoneCall,
  Sparkles,
  Workflow,
} from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionEyebrow } from "@/components/seo/JsonLd";
import { DIVISION_META } from "@/lib/divisions";

export function DivisionShowcaseSection() {
  return (
    <section
      id="divisions"
      className="relative scroll-mt-24 overflow-hidden border-b border-white/[0.07] bg-[#050505] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 sm:gap-10 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <SectionEyebrow index="02" label="Three Divisions" />
            <h2 className="mt-5 font-display text-[clamp(1.9rem,6vw,4rem)] font-semibold leading-[1.04] tracking-[-0.032em] text-ink sm:mt-6">
              Specialized Microsites.{" "}
              <span className="text-ink-muted">One Connected Ecosystem.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="max-w-md text-[14.5px] leading-relaxed text-ink-muted sm:text-[15px] lg:ml-auto">
              Each division carries its own focus, visual language, and dedicated
              service experience—united by the same UPSHIFT brand and engineering
              standards.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 space-y-6 sm:mt-16 sm:space-y-8">
          {/* 1. UPSHIFT Studio — Dark Creative */}
          <Reveal>
            <article className="group relative overflow-hidden rounded-[28px] border border-white/[0.11] bg-[#0a0c0b] p-6 sm:p-9 lg:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/60 to-transparent"
              />
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
                <div className="lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-lime/30 bg-lime/[0.08] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-lime">
                      <Layers size={12} />
                      {DIVISION_META.studio.name}
                    </span>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-subtle">
                      Dark Creative Theme
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink">
                    {DIVISION_META.studio.homeTitle}
                  </h3>
                  <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-muted sm:text-base">
                    {DIVISION_META.studio.homeDescription}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {DIVISION_META.studio.servicesPreview.map((service) => (
                      <span
                        key={service}
                        className="rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-ink/90"
                      >
                        {service}
                      </span>
                    ))}
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link
                      href={DIVISION_META.studio.href}
                      className="btn-lime inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-[#050505]"
                    >
                      <span>{DIVISION_META.studio.homeCta}</span>
                      <ArrowRight size={16} />
                    </Link>
                    <Link
                      href="/studio#inquire"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-lime"
                    >
                      Start a Studio Project
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#060706]">
                    <div className="flex items-center gap-1.5 border-b border-white/[0.08] bg-[#0e100f] px-4 py-2.5">
                      <span className="h-2 w-2 rounded-full bg-white/20" />
                      <span className="h-2 w-2 rounded-full bg-white/20" />
                      <span className="h-2 w-2 rounded-full bg-lime/80" />
                      <span className="ml-2 font-mono text-[10px] text-ink-subtle">
                        upshift / studio — design. develop. deliver.
                      </span>
                    </div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src="/images/work/atelier-web.jpg"
                        alt="UPSHIFT Studio dark editorial web experience showcase preview"
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060706]/85 via-transparent to-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>

          {/* 2 & 3: Light-Theme Divisions side by side on wide screens */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
            {/* UPSHIFT Automate — Sage-Graphite Technical */}
            <Reveal>
              <article className="group flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-[#C8D4BD] bg-[#E8EFE1] p-6 text-[#111A14] sm:p-9">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#121C15]/15 bg-[#121C15] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#D1F033]">
                      <Workflow size={12} />
                      {DIVISION_META.automate.name}
                    </span>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#425448]">
                      Sage Technical
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#111A14]">
                    {DIVISION_META.automate.homeTitle}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#425448]">
                    {DIVISION_META.automate.homeDescription}
                  </p>

                  {/* Mini sage-graphite workflow node illustration */}
                  <div className="mt-6 rounded-2xl border border-[#C8D4BD] bg-[#F5F8F1] p-4">
                    <p className="mb-3 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#3D5200]">
                      <GitBranch size={12} className="text-[#3D5200]" />
                      Illustrative Workflow
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#111A14]">
                      {["Enquiry", "Lead Capture", "CRM Entry", "Team Alert", "Follow-up"].map(
                        (node, idx) => (
                          <span key={node} className="inline-flex items-center gap-2">
                            <span
                              className={
                                idx === 2
                                  ? "rounded-lg border border-[#121C15] bg-[#121C15] px-2.5 py-1 text-[#D1F033]"
                                  : "rounded-lg border border-[#CFD9C5] bg-white px-2.5 py-1"
                              }
                            >
                              {node}
                            </span>
                            {idx < 4 ? (
                              <span aria-hidden="true" className="text-[#6B7E71]">
                                →
                              </span>
                            ) : null}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {DIVISION_META.automate.servicesPreview.map((service) => (
                      <span
                        key={service}
                        className="rounded-full border border-[#C8D4BD] bg-[#F5F8F1] px-3 py-1.5 text-xs font-medium text-[#111A14]"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#C8D4BD] pt-6">
                  <Link
                    href={DIVISION_META.automate.href}
                    className="btn-lime inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#D1F033] px-6 py-2.5 text-sm font-semibold text-[#050505]"
                  >
                    <span>{DIVISION_META.automate.homeCta}</span>
                    <ArrowRight size={15} />
                  </Link>
                  <Link
                    href="/automate#inquire"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#34463A] transition-colors hover:text-[#111A14]"
                  >
                    Automate My Business
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </article>
            </Reveal>

            {/* UPSHIFT AI — Light Product-focused */}
            <Reveal delay={0.08}>
              <article className="group flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-slate-200 bg-white p-6 text-slate-950 sm:p-9">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8E79A] bg-[#F5FBE0] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#354400]">
                      <Sparkles size={12} />
                      {DIVISION_META.ai.name}
                    </span>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-500">
                      Light Product-Focused
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-slate-950">
                    {DIVISION_META.ai.homeTitle}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                    {DIVISION_META.ai.homeDescription}
                  </p>

                  {/* Mini light-theme product preview card */}
                  <div className="mt-6 space-y-2.5 rounded-2xl border border-slate-200 bg-[#F8F9FB] p-4">
                    <div className="flex items-center justify-between text-[10.5px] font-mono uppercase tracking-[0.12em] text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <MessageSquareText size={12} className="text-[#465A00]" />
                        Simulated Preview
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <PhoneCall size={11} />
                        Chat &amp; Voice
                      </span>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-700">
                      &ldquo;Can I book a consultation for Thursday afternoon?&rdquo;
                    </div>
                    <div className="ml-6 rounded-xl bg-[#0D0F12] px-3.5 py-2 text-xs text-white">
                      &ldquo;Happy to help—I&apos;ve captured your preferred slot for team
                      confirmation.&rdquo;
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {DIVISION_META.ai.servicesPreview.map((service) => (
                      <span
                        key={service}
                        className="rounded-full border border-slate-200 bg-[#F8F9FB] px-3 py-1.5 text-xs font-medium text-slate-800"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-6">
                  <Link
                    href={DIVISION_META.ai.href}
                    className="btn-lime inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#D1F033] px-6 py-2.5 text-sm font-semibold text-[#050505]"
                  >
                    <span>{DIVISION_META.ai.homeCta}</span>
                    <ArrowRight size={15} />
                  </Link>
                  <Link
                    href="/ai#inquire"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 transition-colors hover:text-slate-950"
                  >
                    Request an AI Demo
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
