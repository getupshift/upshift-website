"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { ConsultationCard } from "@/components/forms/ConsultationCard";

export function ParentHeroSection() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-hidden border-b border-white/[0.08] bg-[#050505] pb-14 pt-28 sm:pb-20 sm:pt-36 lg:pb-24"
    >
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_80%_75%_at_40%_35%,#000_25%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8%] top-[6%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.11)_0%,transparent_66%)] sm:h-[680px] sm:w-[680px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-8%] left-[-6%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.035)_0%,transparent_65%)] sm:h-[520px] sm:w-[520px]"
      />

      <div className="relative z-10 mx-auto grid w-full grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12">
        {/* Left: Parent brand statement */}
        <div className="min-w-0 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/[0.11] bg-[#0b0d0c]/90 px-3.5 py-1.5 sm:px-4"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-lime" />
            <span className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted sm:text-[11px] sm:tracking-[0.2em]">
              INNOVATION · DESIGN · INTELLIGENCE
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 break-words font-display text-[clamp(2.15rem,6.4vw,5.15rem)] font-semibold leading-[1.03] tracking-[-0.036em] text-ink sm:mt-7 sm:leading-[1.01]"
          >
            One Vision. Three Ways to{" "}
            <span className="lime-glow-text">Move Business Forward.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-2xl text-[16px] leading-relaxed text-ink-muted sm:text-lg"
          >
            From powerful digital experiences to intelligent automation and AI-powered
            solutions, UPSHIFT helps businesses build, operate and grow smarter.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center sm:gap-3.5"
          >
            <a
              href="#divisions"
              className="btn-lime inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-lime px-7 py-3.5 text-[15px] font-semibold text-[#050505] sm:w-auto"
            >
              <span>Explore Our Divisions</span>
              <ArrowDownRight size={17} />
            </a>

            <Link
              href="/contact?intent=start-project"
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.03] px-7 py-3.5 text-[15px] font-medium text-ink transition-colors duration-200 hover:border-white/[0.3] hover:bg-white/[0.07] sm:w-auto"
            >
              <span>Start a Project</span>
              <ArrowUpRight size={16} />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-6 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-subtle sm:text-[11px]"
          >
            <span>One Parent Brand</span>
            <span className="hidden h-3 w-px bg-white/15 sm:inline-block" />
            <span>Three Specialized Divisions</span>
            <span className="hidden h-3 w-px bg-white/15 sm:inline-block" />
            <span>Shared Engineering Core</span>
          </motion.div>
        </div>

        {/* Right: Restored Free Consultation Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 lg:col-span-5"
        >
          <ConsultationCard />
        </motion.div>
      </div>

      <motion.a
        href="#transformation"
        aria-label="Scroll to interactive transformation sequence"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        className="group absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.22em] text-ink-subtle transition-colors hover:text-lime md:flex"
      >
        <span>Scroll to explore</span>
        <ArrowDown size={13} className="animate-bounce text-lime" />
      </motion.a>
    </section>
  );
}
