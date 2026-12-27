import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { studioServices, type StudioServiceItem } from "@/data/studio";
import { DivisionFaqAccordion } from "@/components/layout/DivisionFaqAccordion";
import { DivisionInquiryForm } from "@/components/forms/DivisionInquiryForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";

export function StudioServiceTemplate({ service }: { service: StudioServiceItem }) {
  const otherServices = studioServices.filter((s) => s.slug !== service.slug);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    provider: {
      "@type": "Organization",
      name: "UPSHIFT Studio",
      parentOrganization: { "@type": "Organization", name: siteConfig.name },
      url: `${siteConfig.siteUrl}/studio`,
    },
    url: `${siteConfig.siteUrl}${service.href}`,
  };

  return (
    <div className="bg-[#050505] text-ink">
      <JsonLd data={serviceJsonLd} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.08] pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pt-40">
        <div
          aria-hidden="true"
          className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_35%_0%,#000_25%,transparent_100%)]"
        />
        <div className="relative z-10 mx-auto w-full px-5 sm:px-8 lg:px-12">
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-lime"
          >
            <ArrowLeft size={14} />
            Back to UPSHIFT Studio
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/[0.07] px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-lime">
                <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                {service.eyebrow}
              </p>
              <h1 className="mt-6 font-display text-[clamp(2.15rem,5.6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.036em] text-ink">
                {service.heroHeadline}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                {service.heroDescription}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#inquire"
                  className="btn-lime inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-lime px-7 py-3 text-sm font-semibold text-[#050505]"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight size={16} />
                </a>
                <Link
                  href="/studio#work"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/[0.15] px-7 py-3 text-sm font-medium text-ink transition-colors hover:border-white/[0.32]"
                >
                  View Portfolio
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[24px] border border-white/[0.1] bg-[#0a0c0b]">
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#101311] px-4 py-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                    {service.mockupLabel}
                  </span>
                  <span className="font-mono text-[10px] text-lime">{service.index}</span>
                </div>
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={service.mockupImage}
                    alt={service.mockupImageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overview + Deliverables & Benefits */}
      <section className="border-b border-white/[0.08] bg-[#060706] py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime">
                Overview
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.028em] text-ink sm:text-4xl">
                {service.title} built for real business outcomes.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.8] text-ink-muted">
                {service.overview}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-[22px] border border-white/[0.09] bg-[#0a0c0b] p-6 sm:p-7">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-lime">
                  Key Deliverables
                </p>
                <ul className="mt-5 space-y-3.5 text-sm text-ink/90">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-lime" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[22px] border border-white/[0.09] bg-[#0a0c0b] p-6 sm:p-7">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-lime">
                  Benefits
                </p>
                <ul className="mt-5 space-y-3.5 text-sm text-ink-muted">
                  {service.benefits.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="border-b border-white/[0.08] bg-[#050505] py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime">
            How We Deliver
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.028em] text-ink sm:text-4xl">
            Clear four-step process.
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {service.process.map((step) => (
              <div
                key={step.step}
                className="rounded-2xl border border-white/[0.09] bg-[#0a0c0b] p-6"
              >
                <span className="font-mono text-xs font-semibold text-lime">
                  {step.step}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <DivisionFaqAccordion
        items={service.faqs}
        theme="dark"
        heading="Questions about"
        headingMuted={`${service.shortTitle}?`}
        description="Straight answers before you share a brief."
        id={`studio-faq-${service.slug}`}
      />

      {/* Shared Project Inquiry */}
      <section id="inquire" className="scroll-mt-24 border-b border-white/[0.08] bg-[#060706] py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-12">
          <DivisionInquiryForm
            division="studio"
            theme="dark"
            defaultService={service.title}
            sourcePage={service.href}
            heading={`Discuss ${service.shortTitle}.`}
          />
        </div>
      </section>

      {/* Cross-links */}
      <section className="bg-[#050505] py-14 sm:py-20">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">
              Other Studio Services
            </h2>
            <Link href="/studio#services" className="text-sm font-medium text-lime hover:text-lime-bright">
              All Studio services →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {otherServices.map((s) => (
              <Link
                key={s.slug}
                href={s.href}
                className="group flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#0a0c0b] p-5 transition-colors hover:border-lime/45"
              >
                <div>
                  <span className="font-mono text-[10.5px] text-lime">{s.index}</span>
                  <p className="mt-2 font-display text-lg font-semibold text-ink group-hover:text-lime-bright">
                    {s.shortTitle}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                    {s.summary}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-lime">
                  Explore <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
