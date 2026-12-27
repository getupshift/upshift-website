import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { automateServices, type AutomateServiceItem } from "@/data/automate";
import { WorkflowDiagram } from "@/components/automate/WorkflowDiagram";
import { DivisionFaqAccordion } from "@/components/layout/DivisionFaqAccordion";
import { DivisionInquiryForm } from "@/components/forms/DivisionInquiryForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";

export function AutomateServiceTemplate({
  service,
}: {
  service: AutomateServiceItem;
}) {
  const otherServices = automateServices.filter((s) => s.slug !== service.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    provider: {
      "@type": "Organization",
      name: "UPSHIFT Automate",
      parentOrganization: { "@type": "Organization", name: siteConfig.name },
      url: `${siteConfig.siteUrl}/automate`,
    },
    url: `${siteConfig.siteUrl}${service.href}`,
  };

  return (
    <div className="bg-[#E8EFE1] text-[#111A14] selection:bg-[#D1F033] selection:text-[#050505]">
      <JsonLd data={jsonLd} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#CFD9C5] bg-[#F1F5EC] pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(18,28,21,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(18,28,21,0.045)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_75%_65%_at_30%_0%,#000_55%,transparent_100%)]"
        />
        <div className="relative z-10 mx-auto w-full px-5 sm:px-8 lg:px-12">
          <Link
            href="/automate"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#425448] transition-colors hover:text-[#111A14]"
          >
            <ArrowLeft size={14} />
            Back to UPSHIFT Automate
          </Link>

          <div className="mt-8 max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#121C15]/15 bg-[#121C15] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#D1F033]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D1F033]" />
              {service.eyebrow}
            </span>
            <h1 className="mt-6 font-display text-[clamp(2.15rem,5.4vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.036em] text-[#111A14]">
              {service.heroHeadline}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#425448] sm:text-lg">
              {service.heroDescription}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#inquire"
                className="btn-lime inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#D1F033] px-7 py-3 text-sm font-semibold text-[#050505]"
              >
                <span>Automate My Business</span>
                <ArrowUpRight size={16} />
              </a>
              <a
                href="#workflow-demo"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#B8C9A6] bg-white px-7 py-3 text-sm font-medium text-[#111A14] transition-colors hover:border-[#121C15]"
              >
                See Workflow Illustration
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Problem vs Solution */}
      <section className="border-b border-[#CFD9C5] bg-[#E8EFE1] py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[24px] border border-[#C8D4BD] bg-[#F7FAF3] p-7 sm:p-9">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#5C7062]">
                Business Problem
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold text-[#111A14]">
                What slows teams down today
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#425448]">
                {service.problem}
              </p>
            </div>

            <div className="rounded-[24px] border border-[#1E2E23] bg-[#121C15] p-7 text-[#F1F5EC] sm:p-9">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#D1F033]">
                Proposed Solution
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold text-white">
                How UPSHIFT Automate structures it
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#C9D6C3]">
                {service.solution}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Illustration */}
      <section
        id="workflow-demo"
        className="scroll-mt-24 border-b border-[#CFD9C5] bg-[#F1F5EC] py-16 sm:py-24"
      >
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="mb-8 max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3D5200]">
              Step-by-Step Flow
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#111A14] sm:text-4xl">
              How {service.shortTitle} operates.
            </h2>
          </div>
          <WorkflowDiagram
            steps={service.workflowSteps}
            title={`${service.title} Flow`}
          />
        </div>
      </section>

      {/* Benefits & Use Cases */}
      <section className="border-b border-[#CFD9C5] bg-[#E8EFE1] py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[24px] border border-[#C8D4BD] bg-[#F7FAF3] p-7 sm:p-8">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#3D5200]">
                Key Benefits
              </p>
              <ul className="mt-5 space-y-3.5 text-sm text-[#26342A]">
                {service.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#3D5200]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[24px] border border-[#C8D4BD] bg-[#F7FAF3] p-7 sm:p-8">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#5C7062]">
                Practical Use Cases
              </p>
              <ul className="mt-5 space-y-3.5 text-sm text-[#26342A]">
                {service.useCases.map((u) => (
                  <li key={u} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#121C15]" />
                    <span>{u}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <DivisionFaqAccordion
        items={service.faqs}
        theme="light"
        surface="sage"
        heading="Common questions about"
        headingMuted={`${service.shortTitle}.`}
        description="Honest scope notes before building your automation."
        id={`automate-faq-${service.slug}`}
      />

      {/* Inquiry */}
      <section
        id="inquire"
        className="scroll-mt-24 border-b border-[#CFD9C5] bg-[#E8EFE1] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-12">
          <DivisionInquiryForm
            division="automate"
            theme="light"
            defaultService={service.title}
            sourcePage={service.href}
            heading={`Explore ${service.shortTitle}.`}
          />
        </div>
      </section>

      {/* Other Automate Solutions */}
      <section className="bg-[#F1F5EC] py-14 sm:py-20">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-[#111A14] sm:text-2xl">
              Other Automation Solutions
            </h2>
            <Link
              href="/automate#solutions"
              className="text-sm font-semibold text-[#334500] hover:text-[#111A14]"
            >
              All solutions →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {otherServices.map((s) => (
              <Link
                key={s.slug}
                href={s.href}
                className="group flex flex-col justify-between rounded-2xl border border-[#C8D4BD] bg-[#F7FAF3] p-5 transition-colors hover:border-[#121C15] hover:bg-white"
              >
                <div>
                  <span className="font-mono text-[10.5px] font-semibold text-[#3D5200]">
                    {s.index}
                  </span>
                  <p className="mt-2 font-display text-lg font-semibold text-[#111A14]">
                    {s.shortTitle}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#425448]">
                    {s.summary}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#334500]">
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
