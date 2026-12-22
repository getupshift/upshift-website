"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { TransformationFallback } from "@/components/three/TransformationFallback";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";
import { useRenderTier } from "@/lib/use-capabilities";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger);
if (typeof window !== "undefined") {
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const TransformationCanvas = dynamic(
  () => import("@/components/three/TransformationCanvas"),
  {
    ssr: false,
    loading: () => <TransformationFallback progress={0} />,
  }
);

interface Chapter {
  index: string;
  eyebrow: string;
  headline: string;
  body: string;
  tags?: string[];
  legend?: string[];
  isFinale?: boolean;
}

const CHAPTERS: Chapter[] = [
  {
    index: "01",
    eyebrow: "The Starting Point",
    headline: "Digital complexity slows good businesses down.",
    body: "Dated websites, crooked spreadsheets, overflowing inboxes, bottleneck gears, and fragmented databases drift apart with no clear link between them.",
    legend: ["Dated site", "Spreadsheets", "Manual inbox", "Bottlenecks", "Siloed data"],
  },
  {
    index: "02",
    eyebrow: "Deconstruct & Diagnose",
    headline: "We look beneath the surface.",
    body: "A diagnostic scan separates every layer—exposing friction and isolating what truly moves the business forward from unnecessary clutter.",
    legend: ["X-ray separation", "Bottleneck audit", "Keep what drives progress"],
  },
  {
    index: "03",
    eyebrow: "Integrated Capabilities",
    headline: "Five connected disciplines working as one.",
    body: "A central strategy hub links websites, search visibility, branding, AI automation, and custom business systems so signals flow cleanly between them.",
    tags: ["01 Websites", "02 Search Visibility", "03 Branding", "04 AI Automation", "05 Business Systems"],
  },
  {
    index: "04",
    eyebrow: "Organized Ecosystem",
    headline: "Complexity becomes a clear, living system.",
    body: "Every discipline locks onto one shared architecture—aligned, symmetrical, and ready to scale calmly alongside your ambition.",
    legend: ["Shared core", "Connected pipelines", "Built to scale"],
  },
  {
    index: "05",
    eyebrow: "The Shift",
    headline: "Your Business. Upgraded.",
    body: "Move Business Forward.",
    isFinale: true,
  },
];

function getChapterIndex(p: number): number {
  if (p < 0.19) return 0;
  if (p < 0.39) return 1;
  if (p < 0.59) return 2;
  if (p < 0.72) return 3;
  return 4;
}

export function CinematicScrollSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const barRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const liftEdgeRef = useRef<HTMLDivElement>(null);

  const [chapterIdx, setChapterIdx] = useState(0);
  const [fallbackProgress, setFallbackProgress] = useState(0);
  const [inView, setInView] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const lastFallbackRef = useRef(0);

  const renderTier = useRenderTier();
  const use3D = renderTier !== "fallback" && !contextLost;
  const isMobile = renderTier === "mobile";
  const isTablet = renderTier === "tablet";

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "320px 0px 320px 0px", threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!trackRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;

          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${Math.max(0.01, p)})`;
          }
          if (pctRef.current) {
            pctRef.current.textContent = `${String(Math.round(p * 100)).padStart(3, "0")}%`;
          }
          if (glowRef.current) {
            glowRef.current.style.opacity = String(0.35 + p * 0.65);
          }

          // Only the arrow detaches inside 3D — the whole 05 — The Shift screen stays unified
          // and lifts smoothly straight up off the viewport via native scroll right after 100%.
          if (liftEdgeRef.current) {
            const beam = Math.max(0, Math.min(1, (p - 0.89) / 0.08));
            liftEdgeRef.current.style.opacity = String(beam);
          }

          const nextIdx = getChapterIndex(p);
          setChapterIdx((prev) => (prev === nextIdx ? prev : nextIdx));

          if (!use3D) {
            if (Math.abs(p - lastFallbackRef.current) > 0.006 || p === 0 || p === 1) {
              lastFallbackRef.current = p;
              setFallbackProgress(p);
            }
          }
        },
      });
    }, trackRef);

    return () => ctx.revert();
  }, [use3D]);

  const jumpToChapter = (idx: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = trackRef.current.offsetHeight - window.innerHeight;
    const targetStops = [0.07, 0.3, 0.52, 0.69, 0.83];
    const targetY = docTop + scrollable * targetStops[idx];

    if (window.__lenis) {
      window.__lenis.scrollTo(targetY, { duration: 0.8 });
    } else {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: targetY, behavior: reduced ? "auto" : "smooth" });
    }
  };

  const chapter = CHAPTERS[chapterIdx];

  return (
    <section
      id="transformation"
      aria-label="Digital business transformation interactive showcase"
      ref={trackRef}
      className="relative h-[350svh] w-full bg-[#050505] sm:h-[400svh] lg:h-[430vh]"
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center overflow-hidden border-y border-white/[0.06]">
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(209,240,51,0.09),transparent_58%)] lg:bg-[radial-gradient(circle_at_50%_45%,rgba(209,240,51,0.09),transparent_58%)]"
          style={{ opacity: 0.35 }}
        />
        <div
          aria-hidden="true"
          className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_75%_70%_at_50%_50%,#000_20%,transparent_100%)]"
        />

        <div className="absolute inset-0">
          {use3D ? (
            <WebGLErrorBoundary
              fallback={<TransformationFallback progress={fallbackProgress} />}
            >
              <TransformationCanvas
                progressRef={progressRef}
                simplified={isTablet}
                mobile={isMobile}
                active={inView}
                onContextLost={() => setContextLost(true)}
              />
            </WebGLErrorBoundary>
          ) : (
            <TransformationFallback progress={fallbackProgress} />
          )}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/92 via-[#050505]/25 via-40% to-[#050505]/45 lg:from-[#050505]/85 lg:via-transparent lg:to-[#050505]/50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 bg-gradient-to-r from-[#050505]/80 via-[#050505]/25 to-transparent lg:block"
        />

        {/* Top Stage Bar */}
        <div className="pointer-events-none absolute inset-x-0 top-[max(4.75rem,calc(env(safe-area-inset-top)+4rem))] z-20 mx-auto flex w-full items-center justify-between px-4 sm:top-20 sm:px-8 lg:top-24 lg:px-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#080908]/88 px-3 py-1 sm:gap-2.5 sm:px-3.5 sm:py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" />
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-muted sm:text-[10.5px] sm:tracking-[0.18em]">
              Transformation Sequence
            </span>
          </div>

          <div
            ref={pctRef}
            className="font-mono text-[10.5px] tabular-nums tracking-[0.18em] text-ink-subtle sm:text-[11px] sm:tracking-[0.2em]"
          >
            000%
          </div>
        </div>

        {/* Synchronized Storytelling Overlay — stays rigidly locked to the lifting 05 screen */}
        <div
          className={cn(
            "relative z-20 mx-auto flex h-full w-full flex-col px-4 sm:px-8 lg:px-12",
            chapter.isFinale
              ? "items-center justify-end pb-[max(3.75rem,calc(env(safe-area-inset-bottom)+3rem))] text-center sm:pb-20 lg:pb-24"
              : "justify-end pb-[max(3.5rem,calc(env(safe-area-inset-bottom)+2.75rem))] sm:pb-20 lg:justify-center lg:pb-0"
          )}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={chapter.index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                chapter.isFinale
                  ? "max-w-2xl px-4 py-2 sm:px-6 sm:py-4"
                  : "w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#060706]/84 p-4 backdrop-blur-sm sm:p-6 lg:max-w-[460px] lg:rounded-none lg:border-transparent lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
              )}
            >
              <p
                className={cn(
                  "font-mono text-[10px] uppercase tracking-[0.18em] text-lime sm:text-[11px] sm:tracking-[0.2em]",
                  chapter.isFinale &&
                    "inline-flex items-center gap-2 rounded-full border border-lime/30 bg-[#050505]/90 px-3.5 py-1 sm:px-4 sm:py-1.5"
                )}
              >
                {chapter.index} — {chapter.eyebrow}
              </p>

              <h2
                className={cn(
                  "mt-2 font-display font-semibold tracking-[-0.032em] text-ink sm:mt-3.5",
                  chapter.isFinale
                    ? "text-[clamp(2rem,8.5vw,4.6rem)] leading-[1.02] lg:leading-[1.0]"
                    : "text-[clamp(1.32rem,5.2vw,3.05rem)] leading-[1.08] lg:leading-[1.06]"
                )}
              >
                {chapter.headline}
              </h2>

              <p
                className={cn(
                  "mt-2 leading-relaxed sm:mt-4",
                  chapter.isFinale
                    ? "font-mono text-xs uppercase tracking-[0.22em] text-lime sm:text-base sm:tracking-[0.24em]"
                    : "max-w-md text-[13px] text-ink-muted sm:text-[15.5px]"
                )}
              >
                {chapter.body}
              </p>

              {chapter.tags ? (
                <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2">
                  {chapter.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-lime/25 bg-lime/[0.08] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-lime-bright sm:px-3 sm:py-1 sm:text-[10.5px] sm:tracking-[0.12em]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}

              {chapter.legend ? (
                <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2">
                  {chapter.legend.map((label) => (
                    <span
                      key={label}
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] sm:px-3 sm:py-1 sm:text-[10px] sm:tracking-[0.12em]",
                        chapter.index === "01"
                          ? "border-amber-400/25 bg-amber-400/[0.06] text-amber-200/85"
                          : "border-white/[0.12] bg-white/[0.03] text-ink-muted"
                      )}
                    >
                      {label}
                    </span>
                  ))}
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile Bottom Interactive Chapter Dots */}
        <div
          aria-label="Sequence chapters"
          className="absolute inset-x-0 bottom-[max(0.6rem,env(safe-area-inset-bottom))] z-30 flex items-center justify-center gap-1 md:hidden"
        >
          {CHAPTERS.map((c, idx) => {
            const active = idx === chapterIdx;
            return (
              <button
                key={c.index}
                type="button"
                onClick={() => jumpToChapter(idx)}
                aria-label={`Jump to chapter ${c.index}: ${c.eyebrow}`}
                className="flex min-h-[32px] items-center px-1.5 focus-visible:outline-lime"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-all duration-200",
                    active ? "w-7 bg-lime" : "w-2 bg-white/25"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Right Interactive Chapter Rail */}
        <div
          aria-label="Sequence chapters"
          className="absolute right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3.5 md:flex lg:right-10"
        >
          {CHAPTERS.map((c, idx) => {
            const active = idx === chapterIdx;
            return (
              <button
                key={c.index}
                type="button"
                onClick={() => jumpToChapter(idx)}
                aria-label={`Jump to chapter ${c.index}: ${c.eyebrow}`}
                className="group flex items-center gap-3 py-0.5 text-right focus-visible:outline-lime"
              >
                <span
                  className={cn(
                    "font-mono text-[10px] uppercase tracking-[0.16em] transition-all duration-200",
                    active
                      ? "translate-x-0 text-lime opacity-100"
                      : "translate-x-2 text-ink-subtle opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                  )}
                >
                  {c.index}
                </span>
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-all duration-200",
                    active
                      ? "w-8 bg-lime"
                      : "w-3 bg-white/25 group-hover:w-5 group-hover:bg-white/60"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Luminous lift horizon accent along the bottom seam as Chapter 05 launches away */}
        <div
          ref={liftEdgeRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[2px] bg-gradient-to-r from-transparent via-lime to-transparent opacity-0 shadow-[0_0_24px_#d1f033]"
        />

        {/* Bottom Progress Hairline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-30 h-[2px] bg-white/[0.06]"
        >
          <div
            ref={barRef}
            className="h-full origin-left bg-gradient-to-r from-lime-deep via-lime to-lime-bright will-change-transform"
            style={{ transform: "scaleX(0.01)" }}
          />
        </div>
      </div>
    </section>
  );
}
