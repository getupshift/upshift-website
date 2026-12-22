import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import {
  fallbackProducts,
  PRODUCT_STATUS_META,
  sanitizeHref,
} from "@/lib/products-shared";
import { getProductPresentation } from "@/lib/product-presentation";
import { getPublicProductBySlug, getPublicProducts } from "@/lib/public-products";
import { ProductStatusBadge } from "@/components/products/ProductStatusBadge";
import { ProductMockup } from "@/components/products/ProductMockup";
import { ProductFeatureIcon } from "@/components/products/ProductIcon";
import { ProductScreenshotsGallery } from "@/components/products/ProductScreenshotsGallery";
import { ProductVideoEmbed } from "@/components/products/ProductVideoEmbed";
import { ProductFaqAccordion } from "@/components/products/ProductFaqAccordion";
import { DemoRequestForm } from "@/components/products/DemoRequestForm";
import { WaitlistForm } from "@/components/products/WaitlistForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export async function generateStaticParams() {
  try {
    const products = await getPublicProducts();
    if (products.length > 0) {
      return products.map((p) => ({ slug: p.slug }));
    }
  } catch {
    // Fallback below keeps static build resilient
  }
  return fallbackProducts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);
  if (!product) return {};

  const statusLabel = PRODUCT_STATUS_META[product.productStatus].label;
  return buildMetadata({
    title: product.seoTitle || `${product.name} (${statusLabel})`,
    description: product.seoDescription || product.shortDescription,
    path: `/products/${product.slug}`,
    keywords: [
      product.name,
      product.category,
      "UPSHIFT",
      ...(product.productStatus === "live" ? ["SaaS software"] : ["early access"]),
    ],
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allProducts = await getPublicProducts();
  const product = allProducts.find((p) => p.slug === slug);
  if (!product) notFound();

  const statusMeta = PRODUCT_STATUS_META[product.productStatus];
  const theme = getProductPresentation(product.mockupVariant);
  const isLive = product.productStatus === "live";
  const isPreLaunch = !statusMeta.isAvailable;
  const relatedProducts = allProducts.filter((p) => p.slug !== product.slug);

  const primaryHref = sanitizeHref(product.primaryCtaHref, "#request-demo");
  const secondaryHref = sanitizeHref(
    product.secondaryCtaHref,
    product.demoUrl || "/contact?intent=start-project"
  );
  const showSecondaryCta =
    Boolean(product.secondaryCtaLabel) &&
    (product.ctaMode === "waitlist" || product.ctaMode === "demo_and_waitlist");
  const showWaitlist =
    product.ctaMode === "waitlist" || product.ctaMode === "demo_and_waitlist";

  // Strictly accurate structured data: only emit Offer when product is LIVE
  // and has explicit numeric pricing tiers; never emit fabricated ratings or prices.
  const numericOffers =
    isLive && product.pricingMode === "tiers"
      ? product.pricingTiers
          .map((t) => {
            const numeric = t.price.replace(/[^0-9.]/g, "");
            if (!numeric || Number.isNaN(Number(numeric))) return null;
            const currency = t.price.includes("₹")
              ? "INR"
              : t.price.includes("€")
              ? "EUR"
              : t.price.includes("£")
              ? "GBP"
              : "USD";
            return {
              "@type": "Offer",
              name: t.name,
              price: numeric,
              priceCurrency: currency,
              availability: "https://schema.org/InStock",
            };
          })
          .filter(Boolean)
      : [];

  const softwareJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: product.name,
    description: product.shortDescription,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: `${siteConfig.siteUrl}/products/${product.slug}`,
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.siteUrl,
    },
    ...(isLive && numericOffers.length > 0 ? { offers: numericOffers } : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.siteUrl },
      { "@type": "ListItem", position: 2, name: "Products", item: `${siteConfig.siteUrl}/products` },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${siteConfig.siteUrl}/products/${product.slug}`,
      },
    ],
  };

  const faqJsonLd =
    product.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: product.faqs.map((fq) => ({
            "@type": "Question",
            name: fq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: fq.answer,
            },
          })),
        }
      : null;

  return (
    <div className="bg-[#F8F9FB] text-slate-950 selection:bg-[#D1F033] selection:text-[#050505]">
      <JsonLd data={faqJsonLd ? [softwareJsonLd, breadcrumbJsonLd, faqJsonLd] : [softwareJsonLd, breadcrumbJsonLd]} />

      {/* Product Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white pb-16 pt-28 sm:pb-20 sm:pt-36">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${theme.topBarClass}`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_80%_65%_at_50%_0%,#000_50%,transparent_100%)]"
        />

        <div className="relative z-10 mx-auto w-full px-5 sm:px-8 lg:px-12">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-950"
          >
            <ArrowLeft size={14} />
            All Products
          </Link>

          <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${theme.tintClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${theme.accentDotClass}`} />
                  {theme.simpleLabel}
                </span>
                <ProductStatusBadge status={product.productStatus} showTooltip />
              </div>

              <h1 className="mt-5 font-display text-[clamp(2.25rem,5.5vw,4rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-slate-950">
                {product.name}
              </h1>

              {product.tagline ? (
                <p className="mt-3 font-display text-lg font-medium text-slate-700 sm:text-xl">
                  {product.tagline}
                </p>
              ) : null}

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:text-base">
                {product.shortDescription}
              </p>

              {/* Honest availability notice for non-live software */}
              {!isLive ? (
                <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
                  <AlertCircle size={15} className="mt-0.5 shrink-0 text-slate-500" />
                  <span>
                    <strong className="font-semibold text-slate-900">
                      Status: {statusMeta.label}.
                    </strong>{" "}
                    {statusMeta.description} Previews shown on this page are illustrative
                    concepts, not live customer dashboards.
                  </span>
                </div>
              ) : null}

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={primaryHref}
                  target={/^https?:\/\//i.test(primaryHref) ? "_blank" : undefined}
                  rel={/^https?:\/\//i.test(primaryHref) ? "noopener noreferrer" : undefined}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#D1F033] px-7 py-3 text-sm font-semibold text-[#050505] shadow-[0_12px_28px_-14px_rgba(152,180,16,0.7)] transition-all hover:bg-[#e0f95a] hover:-translate-y-0.5"
                >
                  {product.primaryCtaLabel || "Request a Demo"}
                  <ArrowUpRight size={16} />
                </a>

                {product.demoUrl && isLive ? (
                  <a
                    href={sanitizeHref(product.demoUrl, "#request-demo")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-900 transition-colors hover:border-slate-900"
                  >
                    Open Live Demo
                    <ExternalLink size={14} />
                  </a>
                ) : showSecondaryCta ? (
                  secondaryHref.startsWith("/") ? (
                    <Link
                      href={secondaryHref}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-900 transition-colors hover:border-slate-900"
                    >
                      {product.secondaryCtaLabel}
                    </Link>
                  ) : (
                    <a
                      href={secondaryHref}
                      target={/^https?:\/\//i.test(secondaryHref) ? "_blank" : undefined}
                      rel={/^https?:\/\//i.test(secondaryHref) ? "noopener noreferrer" : undefined}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-900 transition-colors hover:border-slate-900"
                    >
                      {product.secondaryCtaLabel}
                    </a>
                  )
                ) : null}
              </div>
            </div>

            <div className="lg:col-span-6">
              <ProductMockup
                variant={product.mockupVariant}
                status={product.productStatus}
                name={product.name}
                coverImageUrl={product.coverImageUrl}
              />
            </div>
          </div>

          {/* Plain-English At-a-Glance Strip */}
          <div className="mt-12 grid gap-4 rounded-2xl border border-slate-200 bg-[#F4F6F9] p-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                What it does
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-950">{theme.simpleLabel}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Replaces
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-950">{theme.replaces}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Best for
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-950">
                {theme.bestFor.slice(0, 3).join(", ")}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Current availability
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-950">
                {statusMeta.label} — {product.pricingLabel || "Custom quote"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Product Overview */}
      <section className="mx-auto w-full px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#4E6300]">
              Overview
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.025em] text-slate-950 sm:text-3xl">
              What {product.name} is built to solve.
            </h2>
          </div>
          <div className="lg:col-span-8">
            <p className="text-base leading-[1.8] text-slate-600 sm:text-[17px]">
              {product.overview || product.shortDescription}
            </p>
          </div>
        </div>

        {/* Problem & Solution */}
        {product.problemStatement || product.solutionStatement ? (
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-8">
              <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-slate-500">
                The Problem
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-950">
                Where teams lose time today
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                {product.problemStatement}
              </p>
            </div>
            <div className="rounded-3xl border border-slate-900 bg-[#0D0F12] p-7 text-white sm:p-8">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#D1F033]">
                <Sparkles size={12} />
                The UPSHIFT Approach
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">
                Calm, structured resolution
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                {product.solutionStatement}
              </p>
            </div>
          </div>
        ) : null}
      </section>

      {/* Features */}
      {product.features.length > 0 ? (
        <section className="border-y border-slate-200/90 bg-white py-16 sm:py-24">
          <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#4E6300]">
                Capabilities
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl">
                {isPreLaunch ? "Planned features" : "Core features"}
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {product.features.map((feat) => (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition-all hover:border-slate-300 hover:bg-white hover:shadow-[0_14px_34px_-24px_rgba(15,23,42,0.2)]"
                >
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${theme.iconChipClass}`}
                  >
                    <ProductFeatureIcon name={feat.icon} />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-slate-950">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Screenshots & Interface Preview */}
      <section className="mx-auto w-full px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="mb-8 flex flex-col gap-2 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Screenshots
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl">
              {product.screenshots.length > 0 ? "Inside the workspace." : "Concept interface preview."}
            </h2>
          </div>
          {product.screenshots.length === 0 ? (
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
              Illustrative Mockups
            </span>
          ) : null}
        </div>

        <ProductScreenshotsGallery
          screenshots={product.screenshots}
          productName={product.name}
          mockupVariant={product.mockupVariant}
          status={product.productStatus}
        />
      </section>

      {/* Demo Video — Dark Contrast Theater Band */}
      <section className="border-t border-slate-800 bg-[#0D0F12] py-16 text-white sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12">
          <div className="mb-8 text-center">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D1F033]">
              Demo Video
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
              See how {product.name} fits into daily work.
            </h2>
          </div>
          <ProductVideoEmbed
            videoUrl={product.demoVideoUrl}
            productName={product.name}
            isPreLaunch={isPreLaunch}
          />
        </div>
      </section>

      {/* How It Works */}
      {product.howItWorks.length > 0 ? (
        <section className="border-t border-slate-200/90 bg-[#F8F9FB] py-16 sm:py-24">
          <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                How It Works
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl">
                Straightforward from setup to handoff.
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {product.howItWorks.map((step) => (
                <div
                  key={`${step.step}-${step.title}`}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D0F12] font-mono text-xs font-medium text-[#D1F033]">
                    {step.step}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-slate-950">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Pricing or Custom Quote */}
      <section className="border-t border-slate-200/90 bg-white py-16 sm:py-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#4E6300]">
              Pricing
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl">
              {product.pricingMode === "tiers" && product.pricingTiers.length > 0
                ? "Transparent plans built to scale."
                : product.pricingLabel || "Custom quote & early access"}
            </h2>
            {product.pricingNote ? (
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {product.pricingNote}
              </p>
            ) : null}
          </div>

          {product.pricingMode === "tiers" && product.pricingTiers.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {product.pricingTiers.map((tier) => (
                <div
                  key={tier.name}
                  className={
                    tier.highlighted
                      ? "flex flex-col rounded-3xl border-2 border-[#0D0F12] bg-[#0D0F12] p-7 text-white shadow-xl"
                      : "flex flex-col rounded-3xl border border-slate-200 bg-slate-50/70 p-7"
                  }
                >
                  <p
                    className={`font-mono text-xs uppercase tracking-[0.14em] ${
                      tier.highlighted ? "text-[#D1F033]" : "text-slate-500"
                    }`}
                  >
                    {tier.name}
                  </p>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-semibold tracking-[-0.03em]">
                      {tier.price}
                    </span>
                    {tier.period ? (
                      <span className={`text-sm ${tier.highlighted ? "text-slate-400" : "text-slate-500"}`}>
                        {tier.period}
                      </span>
                    ) : null}
                  </div>
                  <p className={`mt-2 text-sm ${tier.highlighted ? "text-slate-300" : "text-slate-600"}`}>
                    {tier.description}
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check
                          size={15}
                          className={`mt-0.5 shrink-0 ${tier.highlighted ? "text-[#D1F033]" : "text-emerald-600"}`}
                        />
                        <span className={tier.highlighted ? "text-slate-200" : "text-slate-700"}>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8">
                    <a
                      href="#request-demo"
                      className={`inline-flex w-full items-center justify-center rounded-full py-3 text-sm font-semibold transition-colors ${
                        tier.highlighted
                          ? "bg-[#D1F033] text-[#050505] hover:bg-[#e0f95a]"
                          : "bg-[#0D0F12] text-white hover:bg-slate-800"
                      }`}
                    >
                      {tier.ctaLabel || "Request a Demo"}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col gap-6 rounded-3xl border border-slate-200 bg-slate-50/80 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div className="max-w-xl">
                <p className="font-display text-2xl font-semibold text-slate-950">
                  {product.pricingMode === "free_beta"
                    ? "Free during beta for approved partners"
                    : "Tailored pilot & custom quote"}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  We share accurate pricing directly after reviewing your volume, channels,
                  and integration requirements—never guessing or publishing placeholder rates.
                </p>
              </div>
              <a
                href="#request-demo"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#0D0F12] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-800"
              >
                Request Custom Quote
                <ArrowUpRight size={15} />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* FAQs */}
      {product.faqs.length > 0 ? (
        <section className="border-t border-slate-200/90 bg-[#F8F9FB] py-16 sm:py-24">
          <div className="mx-auto w-full max-w-5xl px-5 sm:px-8 lg:px-12">
            <div className="mb-8 text-center">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                FAQ
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950">
                Common questions
              </h2>
            </div>
            <ProductFaqAccordion items={product.faqs} />
          </div>
        </section>
      ) : null}

      {/* Request a Demo + Early Access Waitlist */}
      <section
        id="request-demo"
        className="scroll-mt-24 border-t border-slate-200/90 bg-white py-16 sm:py-24"
      >
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl bg-[#0D0F12] p-7 text-white shadow-[0_24px_56px_-30px_rgba(15,23,42,0.45)] sm:p-8">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D1F033]">
                  Next Steps
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                  Discuss {product.name} with our team.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  Request a plain-English walkthrough, share the tools you already use, or
                  ask our team to build a custom version for your business.
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
                  {[
                    "Honest status & rollout timing briefing",
                    "Quick fit check with your existing apps & workflow",
                    "Custom build option if you need it live sooner",
                  ].map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#D1F033]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {showWaitlist ? (
                <div id="early-access" className="scroll-mt-28 pt-2">
                  <WaitlistForm
                    productSlug={product.slug}
                    productName={product.name}
                    sourcePage={`/products/${product.slug}`}
                  />
                </div>
              ) : null}
            </div>

            <div className="lg:col-span-7">
              <DemoRequestForm
                products={allProducts.map((p) => ({ slug: p.slug, name: p.name }))}
                defaultProductSlug={product.slug}
                sourcePage={`/products/${product.slug}`}
                heading={`Request a ${product.name} demo`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section className="border-t border-slate-200/90 bg-[#F8F9FB] py-16">
          <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-slate-950">
                Explore other products
              </h2>
              <Link
                href="/products"
                className="text-sm font-medium text-slate-600 hover:text-slate-950"
              >
                View all →
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.slice(0, 3).map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-slate-300 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
                      {item.category}
                    </span>
                    <ProductStatusBadge status={item.productStatus} />
                  </div>
                  <p className="mt-3 font-display text-lg font-semibold text-slate-950">
                    {item.name}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {item.shortDescription}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-900 group-hover:translate-x-0.5 transition-transform">
                    View product
                    <ArrowRight size={13} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
