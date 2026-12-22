"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionEyebrow } from "@/components/seo/JsonLd";
import {
  WORK_CATEGORIES,
  workProjects,
  type WorkCategory,
} from "@/data/work";
import type { PublicWorkProject } from "@/lib/public-db";
import { cn } from "@/lib/cn";

export function SelectedWorkSection({
  showHeader = true,
  projects,
}: {
  showHeader?: boolean;
  projects?: PublicWorkProject[];
}) {
  const [category, setCategory] = useState<WorkCategory>("All");
  const source: PublicWorkProject[] = projects && projects.length > 0 ? projects : workProjects;
  const hasRealClientWork = source.some((p) => p.badge === "Client Project");

  const filtered =
    category === "All"
      ? source
      : source.filter((p) => p.category === category);

  return (
    <section
      id="work"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#060706] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        {showHeader ? (
          <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Reveal>
              <SectionEyebrow index="05" label="Selected Work" />
              <h2 className="mt-5 max-w-2xl font-display text-[clamp(1.9rem,6vw,4rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-ink sm:mt-6 sm:leading-[1.03]">
                Built With Purpose.{" "}
                <span className="text-ink-muted">Designed to Perform.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="max-w-md space-y-2">
                <p className="text-sm leading-relaxed text-ink-muted">
                  {hasRealClientWork ? (
                    <>
                      Featuring published{" "}
                      <span className="text-ink">client projects</span>{" "}
                      alongside clearly labeled demonstration concept studies.
                    </>
                  ) : (
                    <>
                      All showcase entries below are clearly labeled{" "}
                      <span className="text-ink">demonstration concept studies</span>{" "}
                      illustrating our visual and engineering direction until live
                      client case studies are published.
                    </>
                  )}
                </p>
              </div>
            </Reveal>
          </div>
        ) : null}

        {/* Filter Pills — horizontally scrollable on mobile */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className={cn(
            "no-scrollbar -mx-5 flex flex-nowrap items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0",
            showHeader ? "mt-8 sm:mt-12" : "mt-0"
          )}
        >
          {WORK_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={cn(
                  "relative min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-colors sm:text-[13px]",
                  active ? "text-[#050505]" : "text-ink-muted hover:text-ink"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="work-filter-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-lime"
                  />
                ) : (
                  <span className="absolute inset-0 rounded-full border border-white/[0.09] bg-white/[0.02]" />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Project Cards Grid */}
        <motion.div
          layout
          className="mt-10 grid gap-6 md:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => (
              <motion.article
                key={project.slug}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  href={`/work/${project.slug}`}
                  className="group block h-full overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#0a0c0b] transition-all duration-500 hover:border-lime/35 sm:rounded-[24px]"
                >
                  {/* Visual */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0e100f]">
                    <Image
                      src={project.image}
                      alt={project.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      priority={idx < 2 && showHeader === false}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0c0b] via-transparent to-black/20 opacity-75"
                    />
                    {/* Concept Study Badge */}
                    <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#060706]/80 px-3 py-1 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink">
                        {project.badge}
                      </span>
                    </div>
                    <span className="absolute right-4 top-4 font-mono text-[11px] text-white/60">
                      {project.index}
                    </span>
                  </div>

                  {/* Metadata & Summary */}
                  <div className="p-5 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-lime">
                        {project.category}
                      </p>
                      <p className="text-xs text-ink-subtle">{project.industry}</p>
                    </div>

                    <h3 className="mt-3 flex items-center justify-between gap-3 font-display text-2xl font-semibold tracking-[-0.025em] text-ink transition-colors group-hover:text-lime-bright">
                      <span>{project.title}</span>
                      <ArrowUpRight
                        size={20}
                        className="shrink-0 text-ink-subtle transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-lime"
                      />
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      {project.summary}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-white/[0.07] pt-5">
                      {project.services.map((service) => (
                        <span
                          key={service}
                          className="rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-[11.5px] text-ink-muted"
                        >
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {showHeader ? (
          <div className="mt-12 flex justify-center">
            <Link
              href="/work"
              className="group inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.02] px-7 py-3.5 text-sm font-medium text-ink transition-all hover:border-lime/50 hover:bg-lime/[0.06]"
            >
              {hasRealClientWork ? "View All Work" : "View All Concept Studies"}
              <ArrowUpRight
                size={15}
                className="text-lime transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
