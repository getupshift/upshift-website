"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2, Sparkles, Users } from "lucide-react";
import {
  PRODUCT_STATUSES,
  PRODUCT_STATUS_META,
  sanitizeHref,
  type ProductStatus,
  type PublicProduct,
} from "@/lib/products-shared";
import { getProductPresentation } from "@/lib/product-presentation";
import { ALL_DIVISION_LABELS } from "@/lib/divisions";
import { ProductStatusBadge } from "@/components/products/ProductStatusBadge";
import { ProductMockup } from "@/components/products/ProductMockup";
import { ProductFeatureIcon } from "@/components/products/ProductIcon";
import { cn } from "@/lib/cn";

export function ProductsCatalogClient({ products }: { products: PublicProduct[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<ProductStatus | "all">("all");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ["All", ...unique];
  }, [products]);

  const presentStatuses = useMemo(() => {
    const set = new Set(products.map((p) => p.productStatus));
    return PRODUCT_STATUSES.filter((s) => set.has(s));
  }, [products]);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeatured),
    [products]
  );

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
      if (selectedStatus !== "all" && p.productStatus !== selectedStatus) return false;
      return true;
    });
  }, [products, selectedCategory, selectedStatus]);

  const leadProduct = featuredProducts[0];
  const leadTheme = leadProduct ? getProductPresentation(leadProduct.mockupVariant) : null;

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* Featured Products Spotlight */}
      {leadProduct && leadTheme && selectedCategory === "All" && selectedStatus === "all" ? (
        <section aria-labelledby="featured-heading">
          <div className="mb-8 flex flex-col gap-3 border-b border-slate-200 pb-6 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#465A00]">
                <Sparkles size={13} />
                Featured Lineup
              </p>
              <h2
                id="featured-heading"
                className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl"
              >
                Start with the work that slows you down most.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">
              Plain-English tools designed for everyday business teams—no engineering
              background required to use or evaluate them.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Lead Featured Card */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-slate-200/90 bg-white shadow-[0_24px_64px_-38px_rgba(15,23,42,0.2)] transition-all duration-300 hover:border-slate-300 hover:shadow-[0_28px_72px_-32px_rgba(15,23,42,0.24)] lg:col-span-7"
            >
              {/* Crisp top color identity bar */}
              <div className={cn("h-1.5 w-full bg-gradient-to-r", leadTheme.topBarClass)} />

              <div className="flex flex-1 flex-col p-6 sm:p-8">
                {/* Top metadata + plain-English purpose pill */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
                        leadTheme.tintClass
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full", leadTheme.accentDotClass)} />
                      {leadTheme.simpleLabel}
                    </span>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-400">
                      {ALL_DIVISION_LABELS[leadProduct.division]} · {leadProduct.category}
                    </span>
                  </div>
                  <ProductStatusBadge status={leadProduct.productStatus} showTooltip />
                </div>

                {/* Title & readable summary */}
                <h3 className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl">
                  <Link href={`/products/${leadProduct.slug}`} className="hover:text-slate-700 transition-colors">
                    {leadProduct.name}
                  </Link>
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-700 sm:text-base">
                  {leadProduct.shortDescription}
                </p>
                {leadProduct.overview &&
                leadProduct.overview !== leadProduct.shortDescription ? (
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
                    {leadProduct.overview}
                  </p>
                ) : null}

                {/* Plain-English "Best for" + "Replaces" quick strip */}
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-4 py-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <Users size={13} className="text-slate-400" />
                    <strong className="font-semibold text-slate-900">Best for:</strong>{" "}
                    {leadTheme.bestFor.join(", ")}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <CheckCircle2 size={13} className="text-emerald-600" />
                    <strong className="font-semibold text-slate-900">Replaces:</strong>{" "}
                    {leadTheme.replaces}
                  </span>
                </div>

                {/* Live/Concept UI preview */}
                <div className="mt-6">
                  <ProductMockup
                    variant={leadProduct.mockupVariant}
                    status={leadProduct.productStatus}
                    name={leadProduct.name}
                    coverImageUrl={leadProduct.coverImageUrl}
                  />
                </div>

                {/* All 6 capabilities — clean hierarchy with colored icon chips */}
                {leadProduct.features.length > 0 ? (
                  <div className="mt-7">
                    <p className="mb-3.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                      What it helps your team do
                    </p>
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      {leadProduct.features.slice(0, 6).map((feat) => (
                        <div
                          key={feat.title}
                          className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-slate-300"
                        >
                          <span
                            className={cn(
                              "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
                              leadTheme.iconChipClass
                            )}
                          >
                            <ProductFeatureIcon name={feat.icon} className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">
                              {feat.title}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                              {feat.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* 4-step How It Works inside dark-header contrast panel */}
                {leadProduct.howItWorks.length > 0 ? (
                  <div className="mt-7 rounded-2xl border border-slate-900/10 bg-[#F4F6F9] p-5">
                    <p className="mb-3.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                      How it works — in 4 simple steps
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {leadProduct.howItWorks.slice(0, 4).map((step) => (
                        <div key={`${step.step}-${step.title}`} className="flex flex-col gap-1.5">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#0D0F12] font-mono text-[10px] font-semibold text-[#D1F033]">
                            {step.step}
                          </span>
                          <p className="text-xs font-semibold text-slate-950">
                            {step.title}
                          </p>
                          <p className="text-[11.5px] leading-relaxed text-slate-600">
                            {step.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Crisp dual-CTA footer bar */}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">
                  <div>
                    <p className="text-xs font-medium text-slate-900">
                      {leadProduct.pricingLabel || "Custom quote"}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Ask for a walkthrough or have us build it custom
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={sanitizeHref(leadProduct.secondaryCtaHref, "/contact?intent=start-project")}
                      className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-900 transition-colors hover:border-slate-900"
                    >
                      {leadProduct.secondaryCtaLabel || "Customize for yourself"}
                    </Link>
                    <Link
                      href={`/products/${leadProduct.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0F12] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                    >
                      Explore {leadProduct.name}
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.article>

            {/* Stacked Secondary Featured Cards */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {featuredProducts.slice(1, 3).map((product, idx) => {
                const theme = getProductPresentation(product.mockupVariant);
                return (
                  <motion.article
                    key={product.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ duration: 0.4, delay: 0.06 * (idx + 1), ease: [0.22, 1, 0.36, 1] }}
                    className="group relative flex flex-1 flex-col overflow-hidden rounded-[24px] border border-slate-200/90 bg-white shadow-[0_18px_48px_-34px_rgba(15,23,42,0.18)] transition-all duration-300 hover:border-slate-300 hover:shadow-[0_24px_56px_-28px_rgba(15,23,42,0.22)]"
                  >
                    <div className={cn("h-1.5 w-full bg-gradient-to-r", theme.topBarClass)} />

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                              theme.tintClass
                            )}
                          >
                            <span className={cn("h-1.5 w-1.5 rounded-full", theme.accentDotClass)} />
                            {theme.simpleLabel}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                            {ALL_DIVISION_LABELS[product.division]}
                          </span>
                        </div>
                        <ProductStatusBadge status={product.productStatus} showTooltip />
                      </div>

                      <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.025em] text-slate-950">
                        <Link href={`/products/${product.slug}`} className="hover:text-slate-700 transition-colors">
                          {product.name}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {product.shortDescription}
                      </p>

                      <p className="mt-3 text-xs text-slate-500">
                        <strong className="font-semibold text-slate-800">Replaces:</strong>{" "}
                        {theme.replaces}
                      </p>

                      <div className="mt-5">
                        <ProductMockup
                          variant={product.mockupVariant}
                          status={product.productStatus}
                          name={product.name}
                          coverImageUrl={product.coverImageUrl}
                          compact
                        />
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-5">
                        <span className="text-xs text-slate-500">
                          {product.pricingLabel || "Custom quote"}
                        </span>
                        <div className="flex items-center gap-2">
                          <Link
                            href={sanitizeHref(product.secondaryCtaHref, "/contact?intent=start-project")}
                            className="rounded-full border border-slate-200 px-3 py-1.5 text-[11.5px] font-medium text-slate-700 transition-colors hover:border-slate-900 hover:text-slate-950"
                          >
                            {product.secondaryCtaLabel || "Customize for yourself"}
                          </Link>
                          <Link
                            href={`/products/${product.slug}`}
                            className="inline-flex items-center gap-1 rounded-full bg-[#0D0F12] px-3.5 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-slate-800"
                          >
                            Details
                            <ArrowUpRight size={13} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Full Catalog with Plain-English Filters */}
      <section id="product-catalog" aria-labelledby="catalog-heading" className="scroll-mt-28">
        <div className="flex flex-col gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Browse Full Catalog
            </p>
            <h2
              id="catalog-heading"
              className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl"
            >
              Every UPSHIFT product, explained simply.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              const count =
                cat === "All"
                  ? products.length
                  : products.filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium transition-all",
                    active
                      ? "border-[#0D0F12] bg-[#0D0F12] text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950"
                  )}
                >
                  <span>{cat}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none",
                      active ? "bg-white/15 text-[#D1F033]" : "bg-slate-100 text-slate-500"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {presentStatuses.length > 1 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-400">
              Release Status:
            </span>
            <button
              type="button"
              onClick={() => setSelectedStatus("all")}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                selectedStatus === "all"
                  ? "bg-slate-200/80 text-slate-900"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              All ({products.length})
            </button>
            {presentStatuses.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedStatus(st)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  selectedStatus === st
                    ? "bg-slate-900 text-white"
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                {PRODUCT_STATUS_META[st].label}
              </button>
            ))}
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              No products match this filter yet.
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              Switch back to &ldquo;All&rdquo; to see every available product.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSelectedStatus("all");
              }}
              className="mt-5 rounded-full bg-[#0D0F12] px-5 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filtered.map((product) => {
                const theme = getProductPresentation(product.mockupVariant);
                return (
                  <motion.article
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-slate-200/90 bg-white shadow-[0_16px_44px_-32px_rgba(15,23,42,0.16)] transition-all duration-300 hover:border-slate-300 hover:shadow-[0_24px_56px_-26px_rgba(15,23,42,0.22)]"
                  >
                    <div className={cn("h-1.5 w-full bg-gradient-to-r", theme.topBarClass)} />

                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                              theme.tintClass
                            )}
                          >
                            <span className={cn("h-1.5 w-1.5 rounded-full", theme.accentDotClass)} />
                            {theme.simpleLabel}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                            {ALL_DIVISION_LABELS[product.division]}
                          </span>
                        </div>
                        <ProductStatusBadge status={product.productStatus} showTooltip />
                      </div>

                      <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.025em] text-slate-950">
                        <Link href={`/products/${product.slug}`} className="hover:text-slate-700 transition-colors">
                          {product.name}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {product.shortDescription}
                      </p>

                      {/* Plain-English "Good for" strip */}
                      <div className="mt-4 grid gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs sm:grid-cols-2">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                            Ideal for
                          </p>
                          <p className="mt-0.5 font-medium text-slate-800">
                            {theme.bestFor.slice(0, 2).join(" · ")}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                            Replaces
                          </p>
                          <p className="mt-0.5 font-medium text-slate-800">
                            {theme.replaces}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5">
                        <ProductMockup
                          variant={product.mockupVariant}
                          status={product.productStatus}
                          name={product.name}
                          coverImageUrl={product.coverImageUrl}
                          compact
                        />
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                        <Link
                          href={`/products/${product.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-950 transition-colors hover:text-slate-600"
                        >
                          See full details
                          <ArrowRight size={15} />
                        </Link>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={sanitizeHref(product.secondaryCtaHref, "/contact?intent=start-project")}
                            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-slate-900"
                          >
                            {product.secondaryCtaLabel || "Customize for yourself"}
                          </Link>
                          <a
                            href="#request-demo"
                            onClick={(e) => {
                              const target = document.getElementById("request-demo");
                              if (target) {
                                e.preventDefault();
                                target.scrollIntoView({ behavior: "smooth" });
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-[#D1F033] px-3.5 py-1.5 text-xs font-semibold text-[#050505] transition-colors hover:bg-[#e0f95a]"
                          >
                            {product.primaryCtaLabel || "Request a Demo"}
                            <ArrowUpRight size={13} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
}
