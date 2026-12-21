import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { getInsightBySlug, insightsArticles } from "@/data/insights";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export async function generateStaticParams() {
  return insightsArticles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) return {};
  return buildMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/insights/${article.slug}`,
    type: "article",
    publishedTime: article.publishedDate,
  });
}

export default async function InsightDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedDate,
    dateModified: article.publishedDate,
    author: {
      "@type": "Organization",
      name: siteConfig.name,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
    },
    mainEntityOfPage: `${siteConfig.siteUrl}/insights/${article.slug}`,
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <article className="border-b border-white/[0.08] bg-[#050505] pb-24 pt-32 sm:pt-40">
        <div className="mx-auto max-w-[760px] px-5 sm:px-8">
          <Link
            href="/insights"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-lime"
          >
            <ArrowLeft size={14} />
            All Insights
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em]">
            <span className="text-lime">{article.category}</span>
            <span className="text-white/25">·</span>
            <span className="text-ink-subtle">{article.readTime}</span>
            <span className="text-white/25">·</span>
            <span className="text-ink-subtle">{article.publishedDate}</span>
          </div>

          <h1 className="mt-5 font-display text-[clamp(2.1rem,4.8vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-ink">
            {article.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-ink-muted">
            {article.excerpt}
          </p>

          {/* Direct AEO Answer Box */}
          <div className="mt-10 rounded-[22px] border border-lime/25 bg-lime/[0.05] p-6 sm:p-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
              In Short
            </p>
            <p className="mt-2.5 text-[16px] leading-relaxed text-ink">
              {article.quickAnswer}
            </p>
          </div>

          {/* Body Sections */}
          <div className="mt-14 space-y-12">
            {article.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[1.75rem]">
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4 text-[16px] leading-[1.82] text-ink-muted">
                  {section.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                {section.bullets ? (
                  <ul className="mt-5 space-y-3 text-[15.5px] leading-relaxed text-ink-muted">
                    {section.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          {/* Takeaway */}
          <div className="mt-14 rounded-[22px] border border-white/[0.1] bg-[#0b0d0c] p-6 sm:p-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
              Key Takeaway
            </p>
            <p className="mt-2.5 text-[16px] leading-relaxed text-ink">
              {article.takeaway}
            </p>
            <Link
              href="/contact?intent=start-project"
              className="btn-lime mt-6 inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-[#050505]"
            >
              <span>Discuss this for your business</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </article>

      <FinalCtaSection />
    </>
  );
}
