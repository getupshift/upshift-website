import { PageHeader } from "@/components/layout/PageHeader";
import { BlogListClient } from "@/components/sections/BlogListClient";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Blog",
  description:
    "Practical articles from UPSHIFT covering AI agents, automation, SaaS engineering, mobile apps, data & analytics, Cloud & DevOps, and SEO/GEO/AEO.",
  path: "/blog",
});

export default function BlogPage() {
  return (
    <>
      <PageHeader
        eyebrow="Blog"
        index="05"
        title="Ideas, Guides & Lessons From Building."
        description="Straightforward articles on AI automation, modern engineering, data clarity, and search visibility—written for founders, operators, and modern teams."
      />
      <section className="border-b border-white/[0.08] bg-[#050505] py-14 sm:py-20 lg:py-24">
        <BlogListClient />
      </section>
      <FinalCtaSection />
    </>
  );
}
