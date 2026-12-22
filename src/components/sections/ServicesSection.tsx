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

function ServiceDetailPanel({ service }: { service: ServiceItem }) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-lime/25 bg-lime/[0.08] sm:h-11 sm:w-11">
              <ServiceIcon style={service.accentStyle} />
            </span>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-lime sm:text-xs sm:tracking-[0.18em]">
              {service.index} · {service.category}
            </span>
          </div>
          <Link
            href={`/services/${service.slug}`}
            className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-muted transition-colors hover:text-lime sm:text-[11px]"
          >
            Full page
            <ArrowUpRight size={13} />
          </Link>
        </div>

        <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.028em] text-ink sm:mt-7 sm:text-[2.1rem]">
          {service.title}
        </h3>

        <p className="mt-2.5 text-[15px] leading-relaxed text-ink/90 sm:mt-3 sm:text-base">
          {service.description}
        </p>

        <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:mt-3">
          {service.expandedIntro}
        </p>

        {service.plainEnglishNote ? (
          <div className="mt-5 rounded-2xl border border-lime/20 bg-lime/[0.04] p-4 sm:mt-6 sm:p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-lime sm:text-[10.5px] sm:tracking-[0.18em]">
              {service.plainEnglishNote.heading}
            </p>
            <dl className="mt-3 space-y-2.5 text-sm">
              {service.plainEnglishNote.items.map((item) => (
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

        <div className="mt-6 sm:mt-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle sm:text-[10.5px] sm:tracking-[0.18em]">
            Included capabilities
          </p>
          <ul className="mt-3 grid gap-2 sm:mt-3.5 sm:grid-cols-2">
            {service.deliverables.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-[13.5px] text-ink-muted sm:text-sm"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-lime/80" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.08] pt-5 sm:mt-9 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
        <Link
          href={`/contact?service=${encodeURIComponent(service.title)}`}
          className="btn-lime inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-[#050505]"
        >
          <span>{service.ctaLabel}</span>
          <ArrowUpRight size={15} />
        </Link>
        <Link
          href={`/services/${service.slug}`}
          className="py-1.5 text-center text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          Explore {service.shortTitle} →
        </Link>
      </div>
    </div>
  );
}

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
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050505] py-16 sm:py-24 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-10%] top-[10%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.07)_0%,transparent_68%)] sm:h-[620px] sm:w-[620px]"
      />

      <div className="relative z-10 mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <SectionEyebrow index="02" label="Services" />
            <h2 className="mt-5 max-w-2xl font-display text-[clamp(1.9rem,6vw,4rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-ink sm:mt-6 sm:leading-[1.03]">
              Everything You Need to{" "}
              <span className="lime-glow-text">Move Forward.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-md text-[14.5px] leading-relaxed text-ink-muted sm:text-[15px]">
              13 connected capabilities across AI &amp; Automation, Engineering,
              and Growth &amp; Brand—explained in plain language.
            </p>
          </Reveal>
        </div>

        {/* Category Filter Tabs — horizontally scrollable on mobile */}
        <div
          role="tablist"
          aria-label="Filter services by pillar"
          className="no-scrollbar -mx-5 mt-8 flex flex-nowrap items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:mt-10 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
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
                  "relative min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-colors sm:text-[13px]",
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

        <Link
          href="/services"
          className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-lime sm:hidden"
        >
          All Capabilities Overview
          <ArrowUpRight size={13} />
        </Link>

        {/* Interactive Split Service Explorer (inline accordion on mobile, split view on desktop) */}
        <div className="mt-6 grid gap-6 sm:mt-8 lg:grid-cols-12">
          <div
            role="tablist"
            aria-label="UPSHIFT services"
            className="flex flex-col gap-2.5 lg:col-span-5"
          >
            {visibleServices.map((service) => {
              const isSelected = service.slug === activeService.slug;
              return (
                <div key={service.slug}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedSlug(service.slug)}
                    className={cn(
                      "group flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 sm:px-5 sm:py-4",
                      isSelected
                        ? "border-lime/45 bg-[#101410] shadow-[0_0_28px_rgba(209,240,51,0.08)]"
                        : "border-white/[0.07] bg-[#0a0c0b] hover:border-white/[0.16] hover:bg-[#0e110f]"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                      <span
                        className={cn(
                          "shrink-0 font-mono text-xs tabular-nums transition-colors",
                          isSelected ? "text-lime" : "text-ink-subtle"
                        )}
                      >
                        {service.index}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "truncate font-display text-[17px] font-medium tracking-[-0.015em] transition-colors sm:text-lg",
                            isSelected ? "text-ink" : "text-ink/80 group-hover:text-ink"
                          )}
                        >
                          {service.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-subtle">
                          {service.category} · {service.shortTitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      size={17}
                      className={cn(
                        "ml-2 shrink-0 transition-all duration-300",
                        isSelected
                          ? "rotate-90 text-lime lg:translate-x-0 lg:rotate-0"
                          : "-translate-x-1 text-ink-subtle group-hover:translate-x-0 group-hover:text-ink"
                      )}
                    />
                  </button>

                  {/* Mobile inline expanded detail right under the selected service */}
                  <AnimatePresence initial={false}>
                    {isSelected ? (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden lg:hidden"
                      >
                        <div className="mt-2 rounded-2xl border border-white/[0.08] bg-[#0b0d0c] p-5">
                          <ServiceDetailPanel service={service} />
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Desktop split detail card */}
          <div className="hidden lg:col-span-7 lg:block">
            <SpotlightCard className="h-full min-h-[460px] p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeService.slug}
                  role="tabpanel"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full"
                >
                  <ServiceDetailPanel service={activeService} />
                </motion.div>
              </AnimatePresence>
            </SpotlightCard>
          </div>
        </div>

        <Reveal delay={0.12} className="mt-6">
          <div className="relative overflow-hidden rounded-[22px] border border-dashed border-lime/35 bg-[linear-gradient(120deg,rgba(209,240,51,0.06)_0%,rgba(10,12,11,0.95)_52%,rgba(10,12,11,0.98)_100%)] p-6 sm:p-10">
            <div className="flex flex-col gap-5 sm:gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3.5 sm:gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-lime/30 bg-lime/[0.1] text-lime sm:h-12 sm:w-12">
                  <Sparkles size={20} strokeWidth={1.6} />
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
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
                className="btn-lime inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-full border border-lime/50 bg-lime/[0.08] px-6 py-3.5 text-sm font-semibold text-lime hover:border-lime hover:bg-lime hover:text-[#050505] md:w-auto"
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
