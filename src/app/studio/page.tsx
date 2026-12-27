import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Layers } from "lucide-react";
import { StudioHeroVisual } from "@/components/studio/StudioHeroVisual";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { DivisionFaqAccordion } from "@/components/layout/DivisionFaqAccordion";
import { DivisionInquiryForm } from "@/components/forms/DivisionInquiryForm";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  studioCapabilities,
  studioFaqs,
  studioProcess,
  studioServices,
  studioTech,
} from "@/data/studio";
import { getPublicWorkProjects } from "@/lib/public-db";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export const metadata = buildMetadata({
  title: "UPSHIFT Studio — Design. Develop. Deliver.",
  description:
    "UPSHIFT Studio crafts custom websites, conversion-focused landing pages, UI/UX design systems, business websites, and modern redesigns.",
  path: "/studio",
  keywords: [
    "UPSHIFT Studio",
    "website development",
    "landing page development",
    "UI/UX design",
    "business websites",
    "website redesign",
  ],
});

const WHY_STUDIO = [
  {
    index: "01",
    title: "Design & engineering under one roof",
    description:
      "Typography, spacing, responsiveness, and interactions translate intact from concept to production code.",
  },
  {
    index: "02",
    title: "Built for non-technical clarity",
    description:
      "Visitors quickly understand what you offer, why to trust you, and how to reach out—without hype or clutter.",
  },
  {
    index: "03",
    title: "Honest showcase standards",
    description:
      "Every project is truthfully labeled as either a live Client Project or a demonstration Concept Study.",
  },
  {
    index: "04",
    title: "Ready for automation & AI",
    description:
      "Studio websites connect directly into UPSHIFT Automate workflows and UPSHIFT AI assistants whenever you grow.",
  },
] as const;

export default async function StudioHomePage() {
  const allProjects = await getPublicWorkProjects();
  const studioProjects = allProjects.filter(
    (p) => !p.division || p.division === "studio" || p.division === "parent"
  );
  const displayProjects = studioProjects.length > 0 ? studioProjects : allProjects;

  const studioJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "UPSHIFT Studio",
    description:
      "Custom websites, landing pages, UI/UX design, business websites, and website redesigns.",
    provider: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.siteUrl,
    },
    url: `${siteConfig.siteUrl}/studio`,
  };

  return (
    <div className="bg-[#050505] text-ink">
      <JsonLd data={studioJsonLd} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.08] pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pb-28 lg:pt-40">
        <div
          aria-hidden="true"
          className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_80%_70%_at_35%_25%,#000_25%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-6%] top-[6%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.12)_0%,transparent_66%)] sm:h-[620px] sm:w-[620px]"
        />

        <div className="relative z-10 mx-auto grid w-full grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
          <div className="min-w-0 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/[0.08] px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-lime">
              <Layers size={12} />
              UPSHIFT STUDIO · DIGITAL EXPERIENCES
            </span>

            <h1 className="mt-6 font-display text-[clamp(2.35rem,5.8vw,4.85rem)] font-semibold leading-[1.01] tracking-[-0.038em] text-ink">
              Digital Experiences That{" "}
              <span className="lime-glow-text">Move Businesses Forward.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              We design and develop high-performing digital experiences that help
              businesses establish their presence, connect with customers and grow
              online.
            </p>

            <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-ink-subtle">
              Design. Develop. Deliver.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#inquire"
                className="btn-lime inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-lime px-7 py-3.5 text-sm font-semibold text-[#050505]"
              >
                <span>Start a Project</span>
                <ArrowUpRight size={16} />
              </a>
              <a
                href="#work"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-white/[0.15] bg-white/[0.02] px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:border-white/[0.3] hover:bg-white/[0.06]"
              >
                <span>Explore Our Work</span>
              </a>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <StudioHeroVisual />
          </div>
        </div>
      </section>

      {/* Services */}
      <section
        id="services"
        className="scroll-mt-24 border-b border-white/[0.08] bg-[#060706] py-16 sm:py-24 lg:py-28"
      >
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime">
                Studio Services
              </p>
              <h2 className="mt-4 max-w-2xl font-display text-[clamp(1.9rem,4.8vw,3.6rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-ink">
                Crafted for presence, clarity and conversion.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-ink-muted">
              Five focused capabilities tailored for growing businesses, product
              launches, and brand refreshes.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {studioServices.map((service, idx) => (
              <Link
                key={service.slug}
                href={service.href}
                className={`group flex flex-col justify-between rounded-[24px] border border-white/[0.09] bg-[#0a0c0b] p-7 transition-all duration-300 hover:border-lime/45 hover:bg-[#0e100f] ${
                  idx === 0 ? "md:col-span-2 lg:col-span-2" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-lime">{service.index}</span>
                    <ArrowUpRight
                      size={16}
                      className="text-ink-subtle transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-lime"
                    />
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-semibold tracking-[-0.025em] text-ink group-hover:text-lime-bright">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                    {service.summary}
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {service.deliverables.slice(0, 3).map((d) => (
                      <li
                        key={d}
                        className="rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-1 text-[11.5px] text-ink/80"
                      >
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 inline-flex items-center gap-1.5 border-t border-white/[0.07] pt-4 text-xs font-semibold text-lime">
                  <span>View deliverables &amp; process</span>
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

      {/* Featured Portfolio Work */}
      <SelectedWorkSection projects={displayProjects} />

      {/* Why Studio */}
      <section className="border-b border-white/[0.08] bg-[#050505] py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime">
                Why Studio
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-4xl">
                Editorial taste backed by clean code.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                No bloated page builders, no generic agency clichés—just thoughtful
                structure engineered for real customers and search visibility.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {WHY_STUDIO.map((item) => (
                <div
                  key={item.index}
                  className="rounded-2xl border border-white/[0.09] bg-[#0a0c0b] p-6"
                >
                  <span className="font-mono text-xs text-lime">{item.index}</span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section
        id="process"
        className="scroll-mt-24 border-b border-white/[0.08] bg-[#060706] py-16 sm:py-24"
      >
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime">
            Our Process
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
            From brief to live launch in five clear steps.
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {studioProcess.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-white/[0.09] bg-[#0a0c0b] p-6"
              >
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-lime">
                  {s.step} · {s.phase}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-ink">
                  {s.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities & Technologies */}
      <section className="border-b border-white/[0.08] bg-[#050505] py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime">
                Capabilities
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                Design &amp; Development Capabilities.
              </h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {studioCapabilities.map((cap) => (
                  <div
                    key={cap.title}
                    className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-[#0a0c0b] p-5"
                  >
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-lime" />
                    <div>
                      <p className="text-sm font-semibold text-ink">{cap.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                        {cap.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime">
                Technologies
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                Tools we build with.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Selected for maintainability, speed, and clean developer handoff—not
                listed as official endorsements or certifications.
              </p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                {studioTech.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/[0.11] bg-[#0a0c0b] px-4 py-2 font-mono text-xs text-ink/90"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <DivisionFaqAccordion
        items={studioFaqs}
        theme="dark"
        heading="Frequently Asked"
        headingMuted="Questions."
        description="Plain-English answers about timelines, content updates, and working with UPSHIFT Studio."
        id="studio-faqs"
      />

      {/* Inquiry */}
      <section
        id="inquire"
        className="scroll-mt-24 bg-[#060706] py-16 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-12">
          <DivisionInquiryForm
            division="studio"
            theme="dark"
            sourcePage="/studio"
          />
        </div>
      </section>
    </div>
  );
}
