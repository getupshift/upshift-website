import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { Reveal } from "@/components/motion/Reveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { solutionsData } from "@/data/solutions";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Solutions",
  description:
    "Tailored digital growth and technology paths for startups, SMBs, e-commerce brands, growing teams, and established enterprises.",
  path: "/solutions",
});

export default function SolutionsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Solutions by Stage"
        index="02"
        title="Built Around Where Your Business Is Today."
        description="Whether you are launching your first flagship product or connecting legacy departments across a growing enterprise, we meet you where you are and build the right next layer."
      />

      <section className="border-b border-white/[0.08] bg-[#050505] py-14 sm:py-24 lg:py-28">
        <div className="mx-auto w-full space-y-5 px-5 sm:space-y-6 sm:px-8 lg:px-12">
          {solutionsData.map((stage, idx) => (
            <Reveal key={stage.id} delay={idx * 0.05}>
              <SpotlightCard className="p-5 sm:p-8 lg:p-10">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-5">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-lime">
                      {stage.index} — {stage.audience}
                    </p>
                    <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl">
                      {stage.headline}
                    </h2>
                    <p className="mt-3 inline-flex items-center gap-2 text-xs text-ink-subtle">
                      <span className="h-1.5 w-1.5 rounded-full bg-lime/80" />
                      Focus: {stage.outcomeFocus}
                    </p>
                  </div>

                  <div className="space-y-4 lg:col-span-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
                        Typical challenge
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {stage.challenge}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
                        How we approach it
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink/90">
                        {stage.approach}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {stage.recommendedServices.map((s) => (
                        <span
                          key={s}
                          className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-ink-muted"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex lg:col-span-2 lg:justify-end">
                    <Link
                      href={`/contact?service=${encodeURIComponent(
                        "Multiple Services / Full Digital Upgrade"
                      )}`}
                      className="btn-lime inline-flex items-center gap-1.5 rounded-full border border-lime/40 bg-lime/[0.08] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-lime hover:border-lime hover:bg-lime hover:text-[#050505]"
                    >
                      <span>Talk to Us</span>
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
