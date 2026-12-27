import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  GitBranch,
  Plug,
  Settings2,
  Workflow,
} from "lucide-react";
import { AutomateHeroVisual } from "@/components/automate/AutomateHeroVisual";
import { WorkflowDiagram } from "@/components/automate/WorkflowDiagram";
import { DivisionFaqAccordion } from "@/components/layout/DivisionFaqAccordion";
import { DivisionInquiryForm } from "@/components/forms/DivisionInquiryForm";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  automateFaqs,
  automateIntegrations,
  automateProcess,
  automateServices,
  automateUseCases,
  defaultAutomateWorkflow,
} from "@/data/automate";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export const metadata = buildMetadata({
  title: "UPSHIFT Automate — Connect. Automate. Scale.",
  description:
    "Intelligent business automation by UPSHIFT Automate: AI chatbots, lead automation, customer enquiry workflows, and CRM integrations.",
  path: "/automate",
  keywords: [
    "UPSHIFT Automate",
    "business automation",
    "lead automation",
    "workflow automation",
    "CRM integrations",
    "AI chatbots",
  ],
});

export default function AutomateHomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "UPSHIFT Automate",
    description:
      "Connect business tools, automate repetitive tasks, and build structured workflows.",
    provider: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.siteUrl,
    },
    url: `${siteConfig.siteUrl}/automate`,
  };

  return (
    <div className="bg-[#E8EFE1] text-[#111A14] selection:bg-[#D1F033] selection:text-[#050505]">
      <JsonLd data={jsonLd} />

      {/* Hero — Warm Sage-Paper Technical Light */}
      <section className="relative overflow-hidden border-b border-[#CFD9C5] bg-[#F1F5EC] pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pb-28 lg:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(18,28,21,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(18,28,21,0.045)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_80%_70%_at_30%_0%,#000_55%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[6%] top-12 h-[340px] w-[500px] rounded-full bg-[#D1F033]/24 blur-[120px]"
        />

        <div className="relative z-10 mx-auto grid w-full grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
          <div className="min-w-0 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#121C15]/15 bg-[#121C15] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#D1F033]">
              <Workflow size={12} />
              UPSHIFT AUTOMATE · BUSINESS AUTOMATION
            </span>

            <h1 className="mt-6 font-display text-[clamp(2.35rem,5.6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.038em] text-[#111A14]">
              Make Your Business Work Smarter.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#425448] sm:text-lg">
              Connect your tools, automate repetitive processes and build intelligent
              workflows that give your business more time to grow.
            </p>

            <p className="mt-4 font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#5C7062]">
              Connect. Automate. Scale.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#inquire"
                className="btn-lime inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#D1F033] px-7 py-3.5 text-sm font-semibold text-[#050505]"
              >
                <span>Automate My Business</span>
                <ArrowUpRight size={16} />
              </a>
              <a
                href="#solutions"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#121C15] px-7 py-3.5 text-sm font-semibold text-[#F1F5EC] transition-colors hover:bg-[#1E2E23]"
              >
                <span>Explore Solutions</span>
              </a>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <AutomateHeroVisual />
          </div>
        </div>
      </section>

      {/* Automation Services */}
      <section
        id="solutions"
        className="scroll-mt-24 border-b border-[#CFD9C5] bg-[#E8EFE1] py-16 sm:py-24 lg:py-28"
      >
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3D5200]">
                Automation Services
              </p>
              <h2 className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4.6vw,3.45rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#111A14]">
                Structured workflows built around real bottlenecks.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#425448]">
              Start with one high-friction process and expand cleanly as your team
              sees value.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {automateServices.map((service, idx) => (
              <Link
                key={service.slug}
                href={service.href}
                className={`group flex flex-col justify-between rounded-[24px] border border-[#C8D4BD] bg-[#F7FAF3] p-7 shadow-[0_14px_38px_-30px_rgba(17,26,20,0.14)] transition-all duration-200 hover:border-[#121C15] hover:bg-white ${
                  idx === 3 ? "lg:col-span-2" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#121C15] font-mono text-[11px] font-semibold text-[#D1F033]">
                      {service.index}
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="text-[#6B7E71] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111A14]"
                    />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.025em] text-[#111A14]">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#425448] sm:text-[15px]">
                    {service.summary}
                  </p>
                </div>

                <div className="mt-7 inline-flex items-center gap-1.5 border-t border-[#CFD9C5] pt-4 text-xs font-semibold text-[#334500]">
                  <span>View problem, flow &amp; benefits</span>
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Workflow Showcase */}
      <section
        id="workflows"
        className="scroll-mt-24 border-b border-[#CFD9C5] bg-[#F1F5EC] py-16 sm:py-24"
      >
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3D5200]">
                <GitBranch size={13} />
                How Automation Works
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#111A14] sm:text-4xl">
                Watch how one enquiry flows cleanly across systems.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#425448]">
              Click any step below to inspect what happens behind the scenes. This is
              an illustrative demonstration—not connected to an external live CRM.
            </p>
          </div>

          <WorkflowDiagram steps={defaultAutomateWorkflow} />
        </div>
      </section>

      {/* Business Use Cases */}
      <section className="border-b border-[#CFD9C5] bg-[#E8EFE1] py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3D5200]">
            Business Use Cases
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#111A14] sm:text-4xl">
            Where structured automation saves real time.
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {automateUseCases.map((uc, idx) => (
              <div
                key={uc.title}
                className="rounded-2xl border border-[#C8D4BD] bg-[#F7FAF3] p-6"
              >
                <span className="font-mono text-[10.5px] font-semibold text-[#3D5200]">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#111A14]">
                  {uc.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#425448]">
                  {uc.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported vs Custom Integrations (Forest-Graphite dark contrast panel!) */}
      <section
        id="integrations"
        className="scroll-mt-24 border-b border-[#CFD9C5] bg-[#F1F5EC] py-16 sm:py-24"
      >
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3D5200]">
              <Plug size={13} />
              Integrations Transparency
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#111A14] sm:text-4xl">
              What&apos;s built in vs. custom-configured.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#425448]">
              We never claim third-party integrations are pre-connected until they are
              actually implemented and verified with your account credentials.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="rounded-[24px] border border-[#1E2E23] bg-[#121C15] p-7 text-[#F1F5EC] sm:p-8">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="font-display text-xl font-semibold">
                  Implemented in UPSHIFT Stack
                </h3>
                <span className="rounded-full bg-[#D1F033] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#050505]">
                  Live Ready
                </span>
              </div>
              <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                {automateIntegrations.implemented.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                  >
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <CheckCircle2 size={14} className="shrink-0 text-[#D1F033]" />
                      {item.name}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#C9D6C3]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-[#C8D4BD] bg-[#E8EFE1] p-7 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#CFD9C5] pb-4">
                <h3 className="font-display text-xl font-semibold text-[#111A14]">
                  Custom Integration Targets
                </h3>
                <span className="rounded-full border border-[#B8C9A6] bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#34463A]">
                  Scoped Per Project
                </span>
              </div>
              <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                {automateIntegrations.customTargets.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-[#CFD9C5] bg-white p-4"
                  >
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-[#111A14]">
                      <Settings2 size={14} className="shrink-0 text-[#3D5200]" />
                      {item.name}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#5C7062]">
                      {item.examples}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#425448]">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Implementation Process */}
      <section
        id="process"
        className="scroll-mt-24 border-b border-[#CFD9C5] bg-[#E8EFE1] py-16 sm:py-24"
      >
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3D5200]">
            Implementation Process
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#111A14] sm:text-4xl">
            Lean, documented rollouts.
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {automateProcess.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-[#C8D4BD] bg-[#F7FAF3] p-6"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#121C15] font-mono text-[10.5px] font-semibold text-[#D1F033]">
                  {s.step}
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#111A14]">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#425448]">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <DivisionFaqAccordion
        items={automateFaqs}
        theme="light"
        surface="sage"
        heading="Automation"
        headingMuted="FAQs."
        description="Straight answers about how we scope, connect, and maintain workflows."
        id="automate-faqs"
      />

      {/* Consultation CTA & Form */}
      <section id="inquire" className="scroll-mt-24 bg-[#E8EFE1] py-16 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-12">
          <DivisionInquiryForm
            division="automate"
            theme="light"
            sourcePage="/automate"
          />
        </div>
      </section>
    </div>
  );
}
