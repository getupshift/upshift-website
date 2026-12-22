"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AppWindow,
  ArrowUpRight,
  BarChart3,
  Bot,
  ChevronRight,
  Cloud,
  Cpu,
  Database,
  Globe,
  Layers,
  Palette,
  Search,
  Smartphone,
  Sparkles,
  TrendingUp,
  Workflow,
} from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { SectionEyebrow } from "@/components/seo/JsonLd";
import {
  SERVICE_CATEGORIES,
  servicesData,
  type ServiceCategory,
  type ServiceItem,
} from "@/data/services";
import { cn } from "@/lib/cn";

function ServiceIcon({ style }: { style: ServiceItem["accentStyle"] }) {
  const cls = "h-5 w-5 text-lime";
  switch (style) {
    case "bot":
      return <Bot className={cls} strokeWidth={1.6} />;
    case "nodes":
      return <Workflow className={cls} strokeWidth={1.6} />;
    case "chart":
      return <BarChart3 className={cls} strokeWidth={1.6} />;
    case "science":
      return <TrendingUp className={cls} strokeWidth={1.6} />;
    case "saas":
      return <Layers className={cls} strokeWidth={1.6} />;
    case "app":
      return <AppWindow className={cls} strokeWidth={1.6} />;
    case "grid":
      return <Globe className={cls} strokeWidth={1.6} />;
    case "mobile":
      return <Smartphone className={cls} strokeWidth={1.6} />;
    case "pipeline":
      return <Database className={cls} strokeWidth={1.6} />;
    case "matrix":
      return <Cpu className={cls} strokeWidth={1.6} />;
    case "cloud":
      return <Cloud className={cls} strokeWidth={1.6} />;
    case "signal":
      return <Search className={cls} strokeWidth={1.6} />;
    case "prism":
      return <Palette className={cls} strokeWidth={1.6} />;
  }
}

const FILTER_TABS: Array<"All" | ServiceCategory> = [
  "All",
  ...SERVICE_CATEGORIES,
];

export function ServicesSection({
  services,
}: {
  services?: ServiceItem[];
}) {
  const catalog = services && services.length > 0 ? services : servicesData;
  const [categoryFilter, setCategoryFilter] = useState<"All" | ServiceCategory>(
    "AI & Automation"
  );
  const [selectedSlug, setSelectedSlug] = useState<string>(catalog[0].slug);

  const visibleServices =
    categoryFilter === "All"
      ? catalog
      : catalog.filter((s) => s.category === categoryFilter);

  const activeService =
    visibleServices.find((s) => s.slug === selectedSlug) ??
    visibleServices[0] ??
    catalog[0];

  const handleCategoryChange = (cat: "All" | ServiceCategory) => {
    setCategoryFilter(cat);
    const nextList =
      cat === "All"
        ? catalog
        : catalog.filter((s) => s.category === cat);
    if (nextList[0] && !nextList.some((s) => s.slug === selectedSlug)) {
      setSelectedSlug(nextList[0].slug);
    }
  };

  return (
    <section
      id="services"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050505] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-10%] top-[10%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.07)_0%,transparent_68%)]"
      />

      <div className="relative z-10 mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <SectionEyebrow index="02" label="Services" />
            <h2 className="mt-6 max-w-2xl font-display text-[clamp(2.15rem,4.7vw,4rem)] font-semibold leading-[1.03] tracking-[-0.032em] text-ink">
              Everything You Need to{" "}
              <span className="lime-glow-text">Move Forward.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-md text-[15px] leading-relaxed text-ink-muted">
              13 connected capabilities across AI &amp; Automation, Engineering,
              and Growth &amp; Brand—explained in plain language.
            </p>
          </Reveal>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter services by pillar"
          className="mt-10 flex flex-wrap items-center gap-2"
        >
          {FILTER_TABS.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat)}
                className={cn(
                  "relative rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-colors sm:text-[13px]",
                  active ? "text-[#050505]" : "text-ink-muted hover:text-ink"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="service-category-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-lime"
                  />
                ) : (
                  <span className="absolute inset-0 rounded-full border border-white/[0.09] bg-white/[0.02]" />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
          <Link
            href="/services"
            className="ml-auto hidden items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-lime sm:inline-flex"
          >
            All Capabilities Overview
            <ArrowUpRight size={13} />
          </Link>
        </div>

        {/* Interactive Split Service Explorer */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div
            role="tablist"
            aria-label="UPSHIFT services"
            className="flex flex-col gap-2.5 lg:col-span-5"
          >
            {visibleServices.map((service) => {
              const isSelected = service.slug === activeService.slug;
              return (
                <button
                  key={service.slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedSlug(service.slug)}
                  className={cn(
                    "group flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left transition-all duration-300",
                    isSelected
                      ? "border-lime/45 bg-[#101410] shadow-[0_0_28px_rgba(209,240,51,0.08)]"
                      : "border-white/[0.07] bg-[#0a0c0b] hover:border-white/[0.16] hover:bg-[#0e110f]"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={cn(
                        "font-mono text-xs tabular-nums transition-colors",
                        isSelected ? "text-lime" : "text-ink-subtle"
                      )}
                    >
                      {service.index}
                    </span>
                    <div>
                      <p
                        className={cn(
                          "font-display text-lg font-medium tracking-[-0.015em] transition-colors",
                          isSelected ? "text-ink" : "text-ink/80 group-hover:text-ink"
                        )}
                      >
                        {service.title}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-subtle">
                        {service.category} · {service.shortTitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={17}
                    className={cn(
                      "shrink-0 transition-all duration-300",
                      isSelected
                        ? "translate-x-0 text-lime"
                        : "-translate-x-1 text-ink-subtle group-hover:translate-x-0 group-hover:text-ink"
                    )}
                  />
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <SpotlightCard className="h-full min-h-[460px] p-7 sm:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeService.slug}
                  role="tabpanel"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="flex h-full flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-lime/25 bg-lime/[0.08]">
                          <ServiceIcon style={activeService.accentStyle} />
                        </span>
                        <span className="font-mono text-xs uppercase tracking-[0.18em] text-lime">
                          {activeService.index} · {activeService.category}
                        </span>
                      </div>
                      <Link
                        href={`/services/${activeService.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted transition-colors hover:text-lime"
                      >
                        Full page
                        <ArrowUpRight size={13} />
                      </Link>
                    </div>

                    <h3 className="mt-7 font-display text-3xl font-semibold tracking-[-0.028em] text-ink sm:text-[2.1rem]">
                      {activeService.title}
                    </h3>

                    <p className="mt-3 text-base leading-relaxed text-ink/90">
                      {activeService.description}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      {activeService.expandedIntro}
                    </p>

                    {activeService.plainEnglishNote ? (
                      <div className="mt-6 rounded-2xl border border-lime/20 bg-lime/[0.04] p-5">
                        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-lime">
                          {activeService.plainEnglishNote.heading}
                        </p>
                        <dl className="mt-3 space-y-2.5 text-sm">
                          {activeService.plainEnglishNote.items.map((item) => (
                            <div key={item.term}>
                              <dt className="font-medium text-ink">{item.term}</dt>
                              <dd className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                                {item.explanation}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    ) : null}

                    <div className="mt-7">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-subtle">
                        Included capabilities
                      </p>
                      <ul className="mt-3.5 grid gap-2 sm:grid-cols-2">
                        {activeService.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-sm text-ink-muted"
                          >
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-lime/80" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-9 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                      href={`/contact?service=${encodeURIComponent(activeService.title)}`}
                      className="btn-lime inline-flex items-center justify-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-[#050505]"
                    >
                      <span>{activeService.ctaLabel}</span>
                      <ArrowUpRight size={15} />
                    </Link>
                    <Link
                      href={`/services/${activeService.slug}`}
                      className="text-center text-sm font-medium text-ink-muted transition-colors hover:text-ink"
                    >
                      Explore {activeService.shortTitle} →
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </SpotlightCard>
          </div>
        </div>

        <Reveal delay={0.12} className="mt-6">
          <div className="relative overflow-hidden rounded-[22px] border border-dashed border-lime/35 bg-[linear-gradient(120deg,rgba(209,240,51,0.06)_0%,rgba(10,12,11,0.95)_52%,rgba(10,12,11,0.98)_100%)] p-8 sm:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-lime/30 bg-lime/[0.1] text-lime">
                  <Sparkles size={20} strokeWidth={1.6} />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
                    Have Something Different in Mind?
                  </h3>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                    Tell us what you&apos;re trying to build. We&apos;ll help you
                    figure out the technology.
                  </p>
                </div>
              </div>
              <Link
                href="/contact?service=Something+Different+%2F+Not+Sure+Yet"
                className="btn-lime inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-lime/50 bg-lime/[0.08] px-6 py-3.5 text-sm font-semibold text-lime hover:border-lime hover:bg-lime hover:text-[#050505]"
              >
                <span>Discuss Your Idea</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
