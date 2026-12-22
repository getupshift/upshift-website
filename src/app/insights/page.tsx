import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { Reveal } from "@/components/motion/Reveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { insightsArticles } from "@/data/insights";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Insights",
  description:
    "Plain-English guides from UPSHIFT covering SEO, GEO & AEO, practical AI automation, custom CRMs, and high-converting web design.",
  path: "/insights",
});

export default function InsightsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Insights"
        index="05"
        title="Complex Technology. Explained Clearly."
        description="Straightforward articles answering the questions founders and business owners ask most—built for human clarity, traditional search, and AI discovery."
      />

      <section className="border-b border-white/[0.08] bg-[#050505] py-14 sm:py-24 lg:py-28">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-5 sm:gap-6 md:grid-cols-2">
            {insightsArticles.map((article, idx) => (
              <Reveal key={article.slug} delay={idx * 0.06}>
                <Link href={`/insights/${article.slug}`} className="group block h-full">
                  <SpotlightCard className="flex h-full flex-col justify-between p-5 sm:p-8 lg:p-10">
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
                          {article.index} — {article.category}
                        </span>
                        <span className="font-mono text-[11px] text-ink-subtle">
                          {article.readTime}
                        </span>
                      </div>

                      <h2 className="mt-6 font-display text-2xl font-semibold tracking-[-0.025em] text-ink transition-colors group-hover:text-lime-bright sm:text-[1.75rem]">
                        {article.title}
                      </h2>

                      <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
                        {article.excerpt}
                      </p>

                      {/* AEO direct-answer preview */}
                      <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
                          Quick Answer
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink/85">
                          {article.quickAnswer}
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 flex items-center justify-between border-t border-white/[0.08] pt-5 text-sm font-medium text-ink">
                      <span className="font-mono text-[11px] text-ink-subtle">
                        {article.publishedDate}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-lime">
                        Read guide
                        <ArrowUpRight
                          size={15}
                          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>
                  </SpotlightCard>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
