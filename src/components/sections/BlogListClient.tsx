"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import {
  BLOG_CATEGORIES,
  blogPosts,
  type BlogCategory,
} from "@/data/blog";
import { cn } from "@/lib/cn";

export function BlogListClient() {
  const [category, setCategory] = useState<BlogCategory>("All");

  const filtered =
    category === "All"
      ? blogPosts
      : blogPosts.filter((post) => post.category === category);

  const featured =
    category === "All" ? filtered.find((p) => p.featured) : undefined;
  const rest = featured
    ? filtered.filter((p) => p.slug !== featured.slug)
    : filtered;

  return (
    <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
      {/* Category Filters — horizontally scrollable on mobile */}
      <div
        role="tablist"
        aria-label="Filter blog posts by category"
        className="no-scrollbar -mx-5 flex flex-nowrap items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
      >
        {BLOG_CATEGORIES.map((cat) => {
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
                  layoutId="blog-filter-pill"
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

      {/* Featured Lead Post */}
      {featured ? (
        <Link href={`/blog/${featured.slug}`} className="group mt-8 block sm:mt-10">
          <SpotlightCard className="p-5 sm:p-11 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em]">
                  <span className="rounded-full border border-lime/35 bg-lime/[0.1] px-3 py-1 text-lime">
                    Featured
                  </span>
                  <span className="text-lime">{featured.category}</span>
                  <span className="text-white/25">·</span>
                  <span className="text-ink-subtle">{featured.readTime}</span>
                </div>

                <h2 className="mt-6 font-display text-[clamp(1.9rem,3.6vw,3.1rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink transition-colors group-hover:text-lime-bright">
                  {featured.title}
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
                  {featured.excerpt}
                </p>

                <div className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-lime">
                  Read article
                  <ArrowUpRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-white/[0.08] bg-[#070807] p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-subtle">
                    Quick Summary
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink/90">
                    {featured.quickAnswer}
                  </p>
                  <p className="mt-4 border-t border-white/[0.07] pt-3 font-mono text-[11px] text-ink-subtle">
                    Published {featured.publishedDate}
                  </p>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </Link>
      ) : null}

      {/* Remaining Blog Grid */}
      <motion.div
        layout
        className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {rest.map((post) => (
            <motion.article
              key={post.slug}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link href={`/blog/${post.slug}`} className="group block h-full">
                <SpotlightCard className="flex h-full flex-col justify-between p-5 sm:p-7 lg:p-8">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-lime">
                        {post.index} — {post.category}
                      </span>
                      <span className="font-mono text-[10.5px] text-ink-subtle">
                        {post.readTime}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-lime-bright sm:text-2xl">
                      {post.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-7 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs">
                    <span className="font-mono text-ink-subtle">
                      {post.publishedDate}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-lime">
                      Read
                      <ArrowUpRight
                        size={14}
                        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </div>
                </SpotlightCard>
              </Link>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
