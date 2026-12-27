import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Info } from "lucide-react";
import { aiServices, type AiServiceItem } from "@/data/ai";
import { AiInteractiveDemo } from "@/components/ai/AiInteractiveDemo";
import { DivisionFaqAccordion } from "@/components/layout/DivisionFaqAccordion";
import { DivisionInquiryForm } from "@/components/forms/DivisionInquiryForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";

export function AiServiceTemplate({ service }: { service: AiServiceItem }) {
  const otherServices = aiServices.filter((s) => s.slug !== service.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    provider: {
      "@type": "Organization",
      name: "UPSHIFT AI",
      parentOrganization: { "@type": "Organization", name: siteConfig.name },
      url: `${siteConfig.siteUrl}/ai`,
    },
    url: `${siteConfig.siteUrl}${service.href}`,
  };

  return (
    <div className="bg-[#F4F6F9] text-slate-950 selection:bg-[#D1F033] selection:text-[#050505]">
      <JsonLd data={jsonLd} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[8%] top-10 h-[320px] w-[460px] rounded-full bg-[#D1F033]/20 blur-[110px]"
        />
        <div className="relative z-10 mx-auto w-full px-5 sm:px-8 lg:px-12">
          <Link
            href="/ai"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-slate-600 transition-colors hover:text-slate-950"
          >
            <ArrowLeft size={14} />
            Back to UPSHIFT AI
          </Link>

          <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D8E79A] bg-[#F5FBE0] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#354400]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#8DAD00]" />
                {service.eyebrow}
              </span>
              <h1 className="mt-6 font-display text-[clamp(2.15rem,5.2vw,4.35rem)] font-semibold leading-[1.03] tracking-[-0.036em] text-slate-950">
                {service.heroHeadline}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {service.heroDescription}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#inquire"
                  className="btn-lime inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#D1F033] px-7 py-3 text-sm font-semibold text-[#050505]"
                >
                  <span>Request an AI Demo</span>
                  <ArrowUpRight size={16} />
                </a>
                <Link
                  href="/ai#products"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-7 py-3 text-sm font-medium text-slate-900 hover:border-slate-900"
                >
                  View AI Products
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <AiInteractiveDemo initialMode={service.demoMode} compact />
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section className="border-b border-slate-200 bg-[#F4F6F9] py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[24px] border border-slate-200 bg-white p-7 sm:p-9">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Problem Statement
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold text-slate-950">
                Why teams look for assistance
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                {service.problem}
              </p>
            </div>
            <div className="rounded-[24px] border border-slate-800 bg-[#0D0F12] p-7 text-white sm:p-9">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#D1F033]">
                The Approach
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold text-white">
                How {service.shortTitle} helps
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                {service.solution}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 sm:p-5">
            <Info size={16} className="mt-0.5 shrink-0 text-[#465A00]" />
            <p>{service.usageNote}</p>
          </div>
        </div>
      </section>

      {/* Capabilities & Use Cases */}
      <section className="border-b border-slate-200 bg-white py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[24px] border border-slate-200 bg-[#F8F9FB] p-7 sm:p-8">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#465A00]">
                Key Capabilities
              </p>
              <ul className="mt-5 space-y-3.5 text-sm text-slate-800">
                {service.capabilities.map((c) => (
                  <li key={c} className="flex items-start gap-2.5">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#566E00]" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-[#F8F9FB] p-7 sm:p-8">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Use Cases
              </p>
              <ul className="mt-5 space-y-3.5 text-sm text-slate-700">
                {service.useCases.map((u) => (
                  <li key={u} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D0F12]" />
                    <span>{u}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-b border-slate-200 bg-[#F4F6F9] py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#465A00]">
            How It Works
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl">
            Structured rollout in four steps.
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {service.howItWorks.map((st) => (
              <div
                key={st.step}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0D0F12] font-mono text-[10.5px] font-semibold text-[#D1F033]">
                  {st.step}
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-slate-950">
                  {st.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {st.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <DivisionFaqAccordion
        items={service.faqs}
        theme="light"
        heading="Questions about"
        headingMuted={`${service.shortTitle}.`}
        description="Straight expectations on live networks, usage costs, and setup."
        id={`ai-faq-${service.slug}`}
      />

      {/* Demo Inquiry Form */}
      <section id="inquire" className="scroll-mt-24 border-b border-slate-200 bg-[#F4F6F9] py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-12">
          <DivisionInquiryForm
            division="ai"
            theme="light"
            defaultService={service.title}
            sourcePage={service.href}
            heading={`Request a ${service.shortTitle} Demo.`}
          />
        </div>
      </section>

      {/* Other AI Solutions */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-slate-950 sm:text-2xl">
              Other AI Solutions
            </h2>
            <Link
              href="/ai#solutions"
              className="text-sm font-semibold text-[#354400] hover:text-slate-950"
            >
              All AI solutions →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {otherServices.map((s) => (
              <Link
                key={s.slug}
                href={s.href}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8F9FB] p-5 transition-colors hover:border-[#0D0F12] hover:bg-white"
              >
                <div>
                  <span className="font-mono text-[10.5px] font-semibold text-[#465A00]">
                    {s.index}
                  </span>
                  <p className="mt-2 font-display text-lg font-semibold text-slate-950">
                    {s.shortTitle}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {s.summary}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#354400]">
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
