import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { Reveal } from "@/components/motion/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { servicesData } from "@/data/services";
import { getPublicServices } from "@/lib/public-db";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export async function generateStaticParams() {
  return servicesData.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allServices = await getPublicServices();
  const service = allServices.find((s) => s.slug === slug);
  if (!service) return {};
  return buildMetadata({
    title: service.title,
    description: service.description,
    path: `/services/${service.slug}`,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allServices = await getPublicServices();
  const service = allServices.find((s) => s.slug === slug);
  if (!service) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.expandedIntro,
    serviceType: service.title,
    provider: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.siteUrl,
    },
    areaServed: "Worldwide",
    url: `${siteConfig.siteUrl}/services/${service.slug}`,
  };

  const otherServices = allServices.filter((s) => s.slug !== service.slug);

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHeader
        eyebrow={`Service ${service.index}`}
        title={service.title}
        description={service.description}
        meta={
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/contact?service=${encodeURIComponent(service.title)}`}
              className="btn-lime inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-[#050505]"
            >
              <span>{service.ctaLabel}</span>
              <ArrowUpRight size={15} />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
            >
              <ArrowLeft size={14} />
              All Services
            </Link>
          </div>
        }
      />

      <section className="border-b border-white/[0.08] bg-[#050505] py-14 sm:py-20 lg:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="space-y-8 lg:col-span-7">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                  Built around practical business progress.
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-ink-muted">
                  {service.expandedIntro}
                </p>
              </div>

              {service.plainEnglishNote ? (
                <div className="rounded-[24px] border border-lime/25 bg-lime/[0.04] p-7">
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-lime">
                    {service.plainEnglishNote.heading}
                  </p>
                  <div className="mt-5 space-y-5">
                    {service.plainEnglishNote.items.map((item) => (
                      <div key={item.term}>
                        <h3 className="font-display text-lg font-medium text-ink">
                          {item.term}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                          {item.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div>
                <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-ink-subtle">
                  What we focus on
                </h3>
                <ul className="mt-4 space-y-3">
                  {service.outcomes.map((o) => (
                    <li
                      key={o}
                      className="flex items-start gap-3 text-[15px] text-ink/90"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime/15 text-lime">
                        <Check size={12} strokeWidth={2.5} />
                      </span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="space-y-5 lg:col-span-5 lg:space-y-6">
              <div className="rounded-[20px] border border-white/[0.09] bg-[#0b0d0c] p-5 sm:rounded-[24px] sm:p-8">
                <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-lime">
                  Deliverables
                </h3>
                <ul className="mt-5 grid gap-2.5">
                  {service.deliverables.map((d) => (
                    <li
                      key={d}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-sm text-ink-muted"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[20px] border border-white/[0.09] bg-[#0b0d0c] p-5 sm:rounded-[24px] sm:p-8">
                <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-ink-subtle">
                  Ideal for
                </h3>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-muted">
                  {service.idealFor.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/35" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          {/* Related Services */}
          <div className="mt-20 border-t border-white/[0.08] pt-12">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-subtle">
              Explore other capabilities
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {otherServices.map((s) => (
                <Link
                  key={s.slug}
                  href={`/services/${s.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.02] px-5 py-2.5 text-sm text-ink-muted transition-colors hover:border-lime/45 hover:text-ink"
                >
                  <span className="font-mono text-[10px] text-lime">{s.index}</span>
                  {s.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
