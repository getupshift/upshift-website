import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionEyebrow } from "@/components/seo/JsonLd";
import { insightsArticles } from "@/data/insights";
import { blogPosts } from "@/data/blog";

export function LatestInsightsBand() {
  const featured = [
    ...insightsArticles.slice(0, 2).map((a) => ({
      href: `/insights/${a.slug}`,
      tag: a.category,
      meta: a.readTime,
      title: a.title,
      excerpt: a.excerpt,
      kind: "Insight",
    })),
    ...blogPosts.slice(0, 1).map((b) => ({
      href: `/blog/${b.slug}`,
      tag: b.category,
      meta: b.readTime,
      title: b.title,
      excerpt: b.excerpt,
      kind: "Blog",
    })),
  ];

  return (
    <section
      id="insights-preview"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050505] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <SectionEyebrow index="08" label="Insights & Articles" />
            <h2 className="mt-5 max-w-2xl font-display text-[clamp(1.9rem,5.4vw,3.7rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-ink sm:mt-6">
              Complex Technology.{" "}
              <span className="text-ink-muted">Explained Simply.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="flex flex-wrap gap-3">
            <Link
              href="/insights"
              className="group inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-lime/50 hover:text-lime"
            >
              <span>All Insights</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] px-5 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:border-white/[0.25] hover:text-ink"
            >
              <span>Blog</span>
            </Link>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-5 sm:mt-14 md:grid-cols-3">
          {featured.map((item, idx) => (
            <Reveal key={item.href} delay={idx * 0.06}>
              <Link
                href={item.href}
                className="group flex h-full flex-col justify-between rounded-[22px] border border-white/[0.09] bg-[#0a0c0b] p-6 transition-all duration-300 hover:border-lime/35 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em]">
                    <span className="text-lime">
                      {item.kind} · {item.tag}
                    </span>
                    <span className="text-ink-subtle">{item.meta}</span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-lime-bright">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {item.excerpt}
                  </p>
                </div>

                <div className="mt-7 flex items-center gap-1.5 border-t border-white/[0.08] pt-4 text-xs font-semibold text-lime">
                  <span>Read article</span>
                  <ArrowUpRight
                    size={14}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
