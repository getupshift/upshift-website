import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { blogPosts, getBlogPostBySlug } from "@/data/blog";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export async function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    type: "article",
    publishedTime: post.publishedDate,
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const related = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedDate,
    dateModified: post.publishedDate,
    author: { "@type": "Organization", name: siteConfig.name },
    publisher: { "@type": "Organization", name: siteConfig.name },
    mainEntityOfPage: `${siteConfig.siteUrl}/blog/${post.slug}`,
  };

  return (
    <>
      <JsonLd data={blogJsonLd} />
      <article className="border-b border-white/[0.08] bg-[#050505] pb-16 pt-28 sm:pb-24 sm:pt-40">
        <div className="mx-auto max-w-[780px] px-5 sm:px-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-lime"
          >
            <ArrowLeft size={14} />
            Back to Blog
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.16em] sm:mt-8 sm:text-[11px]">
            <span className="text-lime">{post.category}</span>
            <span className="text-white/25">·</span>
            <span className="text-ink-subtle">{post.readTime}</span>
            <span className="text-white/25">·</span>
            <span className="text-ink-subtle">{post.publishedDate}</span>
          </div>

          <h1 className="mt-4 font-display text-[clamp(1.8rem,6.5vw,3.6rem)] font-semibold leading-[1.08] tracking-[-0.032em] text-ink sm:mt-5 sm:leading-[1.06]">
            {post.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-ink-muted sm:mt-5 sm:text-lg">
            {post.excerpt}
          </p>

          <div className="mt-8 rounded-[20px] border border-lime/25 bg-lime/[0.05] p-5 sm:mt-10 sm:rounded-[22px] sm:p-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
              Quick Answer
            </p>
            <p className="mt-2.5 text-[16px] leading-relaxed text-ink">
              {post.quickAnswer}
            </p>
          </div>

          <div className="mt-14 space-y-12">
            {post.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[1.75rem]">
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4 text-[16px] leading-[1.82] text-ink-muted">
                  {section.paragraphs.map((p, i) => (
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

          <div className="mt-14 rounded-[22px] border border-white/[0.1] bg-[#0b0d0c] p-6 sm:p-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
              Key Takeaway
            </p>
            <p className="mt-2.5 text-[16px] leading-relaxed text-ink">
              {post.takeaway}
            </p>
            <Link
              href="/contact?intent=start-project"
              className="btn-lime mt-6 inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-[#050505]"
            >
              <span>Talk to our team</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        {/* Related posts */}
        <div className="mx-auto mt-20 w-full border-t border-white/[0.08] px-5 pt-14 sm:px-8 lg:px-12">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-subtle">
            More from the blog
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="group rounded-2xl border border-white/[0.08] bg-[#0b0d0c] p-6 transition-colors hover:border-lime/40"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-lime">
                  {item.category}
                </p>
                <p className="mt-2 font-display text-lg font-medium text-ink transition-colors group-hover:text-lime-bright">
                  {item.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </article>

      <FinalCtaSection />
    </>
  );
}
