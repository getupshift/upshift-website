import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  HelpCircle,
  Info,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getPublicProducts } from "@/lib/public-products";
import { PRODUCT_STATUSES, PRODUCT_STATUS_META } from "@/lib/products-shared";
import { getProductPresentation } from "@/lib/product-presentation";
import { ProductsCatalogClient } from "@/components/products/ProductsCatalogClient";
import { DemoRequestForm } from "@/components/products/DemoRequestForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export const metadata = buildMetadata({
  title: "Products — Intelligent Business Software",
  description:
    "Explore UPSHIFT software products designed to simplify operations, automate workflows and help businesses grow — including UPSHIFT Chat, Reception, Automate, and Insights.",
  path: "/products",
  keywords: [
    "UPSHIFT products",
    "UPSHIFT Chat",
    "UPSHIFT Reception",
    "UPSHIFT Automate",
    "UPSHIFT Insights",
    "AI business software",
    "workflow automation",
  ],
});

export default async function ProductsPage() {
  const products = await getPublicProducts();

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${siteConfig.name} Products`,
    description:
      "Explore intelligent software products designed to simplify operations, automate workflows and help businesses grow.",
    url: `${siteConfig.siteUrl}/products`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${siteConfig.siteUrl}/products/${p.slug}`,
        name: p.name,
        description: p.shortDescription,
      })),
    },
  };

  return (
    <div className="bg-[#F4F6F9] text-slate-950 selection:bg-[#D1F033] selection:text-[#050505]">
      <JsonLd data={collectionJsonLd} />

      {/* 1. Asymmetric High-Hierarchy Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white pb-16 pt-28 sm:pb-20 sm:pt-36 lg:pb-24 lg:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_80%_70%_at_30%_0%,#000_55%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[8%] top-10 h-[340px] w-[520px] rounded-full bg-[#D1F033]/22 blur-[120px]"
        />

        <div className="relative z-10 mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left: Clear headline + plain-English value + CTAs */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D8E79A] bg-[#F5FBE0] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#354400]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#8DAD00]" />
                UPSHIFT Product Suite
              </span>

              <h1 className="mt-6 font-display text-[clamp(2.4rem,5.4vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-slate-950">
                Technology that moves your business forward.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Explore intelligent software products designed to simplify operations,
                automate workflows and help businesses grow.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#product-catalog"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#D1F033] px-7 py-3 text-sm font-semibold text-[#050505] shadow-[0_14px_30px_-14px_rgba(130,156,12,0.7)] transition-all hover:bg-[#e0f95a] hover:-translate-y-0.5"
                >
                  Explore Products
                  <ArrowDownRight size={16} />
                </a>
                <a
                  href="#request-demo"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#0D0F12] px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-slate-800"
                >
                  Request a Demo
                  <ArrowUpRight size={16} />
                </a>
              </div>

              {/* Non-technical reassurance strip */}
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-slate-200 pt-6 text-xs font-medium text-slate-700">
                <span className="inline-flex items-center gap-2">
                  <MessageSquare size={15} className="text-[#566E00]" />
                  Explained in plain English
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck size={15} className="text-sky-600" />
                  Honest release status labels
                </span>
                <span className="inline-flex items-center gap-2">
                  <Sparkles size={15} className="text-amber-600" />
                  Custom-built option if you need it now
                </span>
              </div>
            </div>

            {/* Right: Dark Contrast "Suite at a Glance" Quick Switcher */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-[28px] border border-slate-800 bg-[#0D0F12] p-6 text-white shadow-[0_32px_70px_-34px_rgba(15,23,42,0.55)] sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D1F033]/70 to-transparent"
                />
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D1F033]">
                      At a Glance
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-white">
                      What does each tool do?
                    </h2>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-slate-300">
                    {products.length} {products.length === 1 ? "tool" : "tools"}
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {products.map((p, idx) => {
                    const theme = getProductPresentation(p.mockupVariant);
                    const statusMeta = PRODUCT_STATUS_META[p.productStatus];
                    return (
                      <Link
                        key={p.id}
                        href={`/products/${p.slug}`}
                        className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 transition-all hover:border-[#D1F033]/50 hover:bg-white/[0.08]"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <span className="font-mono text-[11px] font-medium text-[#D1F033]">
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {p.name}
                            </p>
                            <p className="truncate text-xs text-slate-300">
                              {theme.simpleLabel}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          <span className="hidden rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-slate-300 sm:inline-block">
                            {statusMeta.label}
                          </span>
                          <ArrowRight
                            size={15}
                            className="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#D1F033]"
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>

                <p className="mt-4 text-[11.5px] leading-relaxed text-slate-400">
                  Not sure which one fits?{" "}
                  <a
                    href="#request-demo"
                    className="font-medium text-[#D1F033] underline decoration-[#D1F033]/40 underline-offset-4 hover:decoration-[#D1F033]"
                  >
                    Tell us your goal
                  </a>{" "}
                  and we&apos;ll point you to the right starting point.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Honest Status Legend Strip */}
      <section className="border-b border-slate-200 bg-[#EEF1F6] py-5">
        <div className="mx-auto flex w-full flex-col gap-3 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
            <Info size={14} className="shrink-0 text-slate-500" />
            <span>Status Guide — every product shows its real build stage:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRODUCT_STATUSES.map((st) => (
              <span
                key={st}
                title={PRODUCT_STATUS_META[st].description}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] ${PRODUCT_STATUS_META[st].badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${PRODUCT_STATUS_META[st].dotClass}`} />
                {PRODUCT_STATUS_META[st].label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Main Featured Showcase & Full Catalog */}
      <div className="mx-auto w-full px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        {products.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-slate-950">
              Products are being prepared.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              No products are currently published. Request a walkthrough below or reach out
              to our team to discuss custom software needs.
            </p>
          </div>
        ) : (
          <ProductsCatalogClient products={products} />
        )}
      </div>

      {/* 4. Dark High-Contrast "Which Tool Do You Need?" Helper Band */}
      {products.length > 0 ? (
        <section className="relative overflow-hidden bg-[#0D0F12] py-16 text-white sm:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D1F033]/55 to-transparent"
          />
          <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D1F033]">
                  <HelpCircle size={13} />
                  Quick Guide for Business Owners
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                  Which UPSHIFT tool matches your headache?
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-slate-400">
                No need to guess from technical buzzwords. Pick the problem that sounds
                most familiar.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => {
                const theme = getProductPresentation(product.mockupVariant);
                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition-all hover:border-[#D1F033]/55 hover:bg-white/[0.07]"
                  >
                    <div>
                      <p className="font-display text-xl font-semibold leading-snug text-white">
                        &ldquo;{theme.painQuestion}&rdquo;
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-slate-400">
                        {theme.replaces}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                      <div>
                        <p className="text-xs font-semibold text-[#D1F033]">{product.name}</p>
                        <p className="text-[11px] text-slate-400">{theme.simpleLabel}</p>
                      </div>
                      <ArrowRight
                        size={16}
                        className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#D1F033]"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* 5. Simple 3-Step "How Getting Started Works" Band */}
      <section className="border-b border-slate-200 bg-[#F4F6F9] py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#465A00]">
              Simple Process
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl">
              How working with us feels.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                num: "01",
                title: "Tell us what feels slow or manual",
                body: "No technical specification needed. A short note about your day-to-day bottleneck is plenty to start.",
              },
              {
                num: "02",
                title: "Get a plain-English walkthrough",
                body: "We show where the product stands today, whether it fits your tools, and realistic timelines—no pressure.",
              },
              {
                num: "03",
                title: "Wait for launch or build it custom",
                body: "Join early access for our upcoming release, or ask our engineering team to tailor a custom version right away.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_12px_36px_-28px_rgba(15,23,42,0.14)]"
              >
                <span className="font-display text-4xl font-bold tracking-[-0.04em] text-slate-200">
                  {step.num}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-slate-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Demo Request Section */}
      <section id="request-demo" className="scroll-mt-24 bg-white py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl bg-[#0D0F12] p-7 text-white shadow-[0_24px_56px_-30px_rgba(15,23,42,0.45)] sm:p-9">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D1F033]">
                  Talk to a Real Person
                </p>
                <h2 className="mt-2.5 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                  Want a guided walkthrough or custom version?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  Pick the product that caught your eye. We&apos;ll give you an honest
                  update on availability and help map out the easiest next step for your
                  business.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-200">
                  {[
                    "Zero jargon — clear answers on what's ready and what's next",
                    "Quick fit check with the apps your team already uses",
                    "Reply via email, phone, WhatsApp, or a short video call",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#D1F033]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 border-t border-white/10 pt-5 text-xs leading-relaxed text-slate-400">
                  Need something tailored from scratch today?{" "}
                  <Link
                    href="/contact?intent=start-project"
                    className="font-semibold text-white underline decoration-[#D1F033]/60 underline-offset-4 hover:text-[#D1F033]"
                  >
                    Customize for yourself
                  </Link>{" "}
                  or{" "}
                  <Link
                    href="/services"
                    className="font-semibold text-white underline decoration-white/30 underline-offset-4 hover:text-[#D1F033]"
                  >
                    browse Services
                  </Link>
                  .
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <DemoRequestForm
                products={products.map((p) => ({ slug: p.slug, name: p.name }))}
                sourcePage="/products"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
