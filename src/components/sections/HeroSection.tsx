"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ConsultationCard } from "@/components/forms/ConsultationCard";
import { siteConfig } from "@/config/site";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#050505] pb-12 pt-24 sm:pb-16 sm:pt-32 lg:pb-20"
    >
      {/* Zero-blur pure CSS architectural grid & radial light */}
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_80%_75%_at_50%_40%,#000_25%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-6%] top-[4%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.1)_0%,transparent_66%)] sm:h-[680px] sm:w-[680px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-8%] left-[-6%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.035)_0%,transparent_65%)] sm:h-[520px] sm:w-[520px]"
      />

      <div className="relative z-10 mx-auto grid w-full items-center gap-9 px-5 sm:gap-12 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12">
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#0b0d0c]/90 px-3.5 py-1.5 sm:gap-3 sm:px-4"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-lime" />
            <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted sm:text-[11px] sm:tracking-[0.18em]">
              {siteConfig.name} — {siteConfig.tagline}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-display text-[clamp(2.25rem,8vw,5.5rem)] font-semibold leading-[1.0] tracking-[-0.038em] text-ink sm:mt-7 sm:leading-[0.98]"
          >
            Your Business{" "}
            <span className="block">
              Deserves an <span className="lime-glow-text">Upgrade.</span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.62, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-xl font-display text-[17px] font-medium leading-snug text-ink/90 sm:mt-7 sm:text-xl"
          >
            We build the digital experiences, systems and strategies that move
            businesses forward.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.62, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-ink-muted sm:mt-4 sm:text-base"
          >
            From high-performance websites and search visibility to intelligent
            automation and custom business systems, we help ambitious businesses
            turn digital potential into real progress.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center sm:gap-3.5"
          >
            <Link
              href="/contact?intent=start-project"
              className="btn-lime inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-lime px-7 py-3.5 text-[15px] font-semibold text-[#050505] sm:w-auto sm:py-4"
            >
              <span>Let&apos;s Build Something Great</span>
              <ArrowUpRight size={17} />
            </Link>

            <Link
              href="#services"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.02] px-7 py-3.5 text-[15px] font-medium text-ink transition-colors duration-200 hover:border-white/[0.28] hover:bg-white/[0.06] sm:py-4"
            >
              Explore Our Services
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.38 }}
            className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle sm:mt-12 sm:gap-x-6 sm:pt-6 sm:text-[11px] sm:tracking-[0.16em]"
          >
            <span>Less complexity. More progress.</span>
            <span className="hidden h-3 w-px bg-white/15 sm:inline-block" />
            <span>Web · Search · Brand · AI · Systems</span>
          </motion.div>
        </div>

        {/* Right Free Consultation Card (replaces previous 3D Hero orb) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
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
