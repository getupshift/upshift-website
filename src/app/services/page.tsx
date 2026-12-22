import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { Reveal } from "@/components/motion/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { SERVICE_CATEGORIES } from "@/data/services";
import { getPublicServices } from "@/lib/public-db";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export const metadata = buildMetadata({
  title: "Services — All Capabilities",
  description:
    "Explore all UPSHIFT services across AI & Automation, Engineering (SaaS, Web Apps, Mobile, CRM, ERP, Cloud & DevOps), and Growth & Brand (SEO/GEO/AEO & Branding).",
  path: "/services",
});

export default async function ServicesPage() {
  const servicesList = await getPublicServices();
  const servicesJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${siteConfig.name} Services`,
    itemListElement: servicesList.map((s, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Service",
        name: s.title,
        description: s.description,
        url: `${siteConfig.siteUrl}/services/${s.slug}`,
        provider: {
          "@type": "Organization",
          name: siteConfig.name,
        },
      },
    })),
  };

  return (
    <>
      <JsonLd data={servicesJsonLd} />
      <PageHeader
        eyebrow="All Capabilities"
        index="01"
        title="Everything You Need to Move Forward."
        description="AI agents, automation, data science, SaaS and mobile engineering, CRM/ERP platforms, cloud infrastructure, search visibility (SEO, GEO & AEO), and branding—built under one roof."
      />

      <section className="bg-[#050505] py-14 sm:py-24 lg:py-28">
        <div className="mx-auto w-full space-y-16 px-5 sm:space-y-24 sm:px-8 lg:px-12">
          {SERVICE_CATEGORIES.map((category) => {
            const list = servicesList.filter((s) => s.category === category);
            return (
              <div key={category} id={category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>
                <div className="mb-7 flex items-end justify-between border-b border-white/[0.09] pb-4 sm:mb-10">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">
                      {category}
                    </p>
                    <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-ink">
                      {category}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-ink-subtle">
                    {list.length} {list.length === 1 ? "service" : "services"}
                  </span>
                </div>

                <div className="grid gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {list.map((service, idx) => (
                    <Reveal key={service.slug} delay={idx * 0.04}>
                      <SpotlightCard className="flex h-full flex-col justify-between p-5 sm:p-7 lg:p-8">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs uppercase tracking-[0.18em] text-lime">
                              {service.index} — {service.shortTitle}
                            </span>
                            <Link
                              href={`/services/${service.slug}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.12] text-ink-muted transition-colors hover:border-lime/50 hover:text-lime"
                              aria-label={`View full ${service.title} details`}
                            >
                              <ArrowUpRight size={15} />
                            </Link>
                          </div>

                          <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.025em] text-ink">
                            {service.title}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-ink/90">
                            {service.description}
                          </p>

                          <div className="mt-5 flex flex-wrap gap-1.5">
                            {service.deliverables.slice(0, 5).map((item) => (
                              <span
                                key={item}
                                className="rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-[11px] text-ink-muted"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                          <Link
                            href={`/services/${service.slug}`}
                            className="text-sm font-medium text-ink transition-colors hover:text-lime"
                          >
                            Details →
                          </Link>
                          <Link
                            href={`/contact?service=${encodeURIComponent(service.title)}`}
                            className="btn-lime inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-lime hover:bg-lime hover:text-[#050505]"
                          >
                            <span>{service.ctaLabel}</span>
                            <ArrowUpRight size={12} />
                          </Link>
                        </div>
                      </SpotlightCard>
                    </Reveal>
                  ))}
                </div>
              </div>
            );
          })}

          <Reveal delay={0.1}>
            <div className="flex flex-col gap-5 rounded-[22px] border border-dashed border-lime/35 bg-lime/[0.04] p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:rounded-[24px] sm:p-10">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-lime/30 bg-lime/[0.1] text-lime">
                  <Sparkles size={20} />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink">
                    Have Something Different in Mind?
                  </h2>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    Tell us what you&apos;re trying to build. We&apos;ll help you
                    figure out the technology.
                  </p>
                </div>
              </div>
              <Link
                href="/contact?service=Something+Different+%2F+Not+Sure+Yet"
                className="btn-lime inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-lime px-6 py-3.5 text-sm font-semibold text-[#050505]"
              >
                <span>Discuss Your Idea</span>
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <ProcessSection />
      <FinalCtaSection />
    </>
  );
}
