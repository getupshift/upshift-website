import Link from "next/link";
import { ArrowRight, ArrowUpRight, Package } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionEyebrow } from "@/components/seo/JsonLd";
import { PRODUCT_STATUS_META, type PublicProduct } from "@/lib/products-shared";
import { ALL_DIVISION_LABELS } from "@/lib/divisions";

export function FeaturedProductsBand({ products }: { products: PublicProduct[] }) {
  if (products.length === 0) return null;

  return (
    <section
      id="products-preview"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#060706] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <SectionEyebrow index="06" label="Featured Products" />
            <h2 className="mt-5 max-w-2xl font-display text-[clamp(1.9rem,5.4vw,3.7rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-ink sm:mt-6">
              Software Built to Simplify{" "}
              <span className="text-ink-muted">Everyday Operations.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <Link
              href="/products"
              className="group inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-lime/50 hover:text-lime"
            >
              <span>View All Products</span>
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-5 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product, idx) => {
            const status = PRODUCT_STATUS_META[product.productStatus] ?? PRODUCT_STATUS_META.coming_soon;
            return (
              <Reveal key={product.id} delay={idx * 0.05}>
                <Link
                  href={`/products/${product.slug}`}
                  className="group flex h-full flex-col justify-between rounded-[22px] border border-white/[0.09] bg-[#0a0c0b] p-6 transition-all duration-300 hover:border-lime/40 hover:bg-[#0e100f]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-lime">
                        <Package size={16} />
                      </span>
                      <span className="rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-muted">
                        {status.label}
                      </span>
                    </div>

                    <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-lime">
                      {ALL_DIVISION_LABELS[product.division]}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.02em] text-ink group-hover:text-lime-bright">
                      {product.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                      {product.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs font-medium text-ink">
                    <span className="text-ink-subtle">
                      {product.pricingLabel || "Custom quote"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-lime">
                      Details
                      <ArrowUpRight
                        size={14}
                        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
