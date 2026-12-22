"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "@/components/motion/Reveal";
import { SectionEyebrow } from "@/components/seo/JsonLd";
import { processSteps } from "@/data/process";

export function ProcessSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 60%"],
  });

  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="process"
      ref={containerRef}
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050505] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <SectionEyebrow index="04" label="Our Process" />
            <h2 className="mt-5 font-display text-[clamp(1.9rem,6vw,4rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-ink sm:mt-6 sm:leading-[1.03]">
              From Idea to <span className="lime-glow-text">Impact.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="max-w-md text-[14.5px] leading-relaxed text-ink-muted sm:text-[15px] lg:ml-auto">
              A predictable five-step workflow designed to keep momentum high,
              decisions simple, and surprises out of the launch week.
            </p>
          </Reveal>
        </div>

        {/* Timeline Spine */}
        <div className="relative mt-12 sm:mt-16 lg:mt-20">
          {/* Desktop horizontal animated line */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-7 hidden h-px bg-white/[0.08] lg:block"
          >
            <motion.div
              style={{ scaleX: lineScale }}
              className="h-full origin-left bg-gradient-to-r from-lime-deep via-lime to-lime-bright shadow-[0_0_14px_rgba(196,255,14,0.5)]"
            />
          </div>

          {/* Mobile/Tablet vertical animated line (dead-center on 40px node) */}
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-5 top-5 w-px -translate-x-1/2 bg-white/[0.08] lg:hidden"
          >
            <motion.div
              style={{ scaleY: lineScale }}
              className="h-full w-full origin-top bg-gradient-to-b from-lime-deep via-lime to-lime-bright"
            />
          </div>

          <div className="grid gap-8 lg:grid-cols-5 lg:gap-5">
            {processSteps.map((step, idx) => (
              <Reveal key={step.index} delay={idx * 0.07} className="relative">
                <div className="flex gap-5 lg:flex-col lg:gap-0">
                  {/* Step Node */}
                  <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-lime/40 bg-[#0c0f0c] font-mono text-xs font-medium text-lime shadow-[0_0_24px_rgba(196,255,14,0.12)] lg:h-14 lg:w-14 lg:text-sm">
                    {step.index}
                  </div>

                  {/* Step Content */}
                  <div className="flex-1 lg:mt-8">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
                      Step {step.index} — {step.phase}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                      {step.description}
                    </p>
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.02] px-3 py-1 text-[11px] text-ink-subtle">
                      <span className="h-1 w-1 rounded-full bg-lime" />
                      {step.output}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
