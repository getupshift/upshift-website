import Link from "next/link";
import { ArrowRight, ArrowUpRight, Info, Package } from "lucide-react";
import { PRODUCT_STATUS_META, type PublicProduct } from "@/lib/products-shared";

export function AiProductsBand({ products }: { products: PublicProduct[] }) {
  const aiProducts = products.filter((p) => p.division === "ai");
  const display = aiProducts.length > 0 ? aiProducts : products;

  return (
    <section
      id="products"
      className="scroll-mt-24 border-b border-slate-200 bg-white py-16 sm:py-24"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#465A00]">
              UPSHIFT AI Products
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl">
              Live status pulled directly from our product catalog.
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#354400] hover:text-slate-950"
          >
            <span>Open full product catalog</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {display.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-slate-200 bg-[#F8F9FB] p-10 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              AI products are currently being updated.
            </p>
            <p className="mt-1.5 text-sm text-slate-600">
              Request a demo below to discuss upcoming releases or a custom build.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {display.map((product) => {
              const status =
                PRODUCT_STATUS_META[product.productStatus] ??
                PRODUCT_STATUS_META.coming_soon;
              const isLive = product.productStatus === "live";

              return (
                <article
                  key={product.id}
                  className="flex h-full flex-col justify-between rounded-[26px] border border-slate-200 bg-[#F8F9FB] p-7 transition-colors hover:border-[#0D0F12] sm:p-8"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D0F12] text-[#D1F033]">
                        <Package size={18} />
                      </span>
                      <span
                        title={status.description}
                        className={
                          isLive
                            ? "inline-flex items-center gap-1.5 rounded-full border border-[#D8E79A] bg-[#F5FBE0] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#354400]"
                            : "inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-700"
                        }
                      >
                        <span
                          className={
                            isLive
                              ? "h-1.5 w-1.5 rounded-full bg-[#8DAD00]"
                              : "h-1.5 w-1.5 rounded-full bg-slate-400"
                          }
                        />
                        {status.label}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.025em] text-slate-950">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                      {product.shortDescription}
                    </p>
                    <p className="mt-3 text-xs text-slate-500">
                      <strong className="font-semibold text-slate-800">Stage note:</strong>{" "}
                      {status.description}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
                    <span className="text-xs font-medium text-slate-700">
                      {product.pricingLabel || "Custom quote"}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <Link
                        href={`/products/${product.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0F12] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                      >
                        <span>View Details</span>
                        <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-[#F4F6F9] p-4 text-xs leading-relaxed text-slate-600 sm:p-5">
          <Info size={16} className="mt-0.5 shrink-0 text-[#465A00]" />
          <p>
            <strong className="font-semibold text-slate-900">
              Transparent third-party usage costs:
            </strong>{" "}
            Where an AI product connects to external providers (such as LLM APIs, Meta
            WhatsApp Business API messaging, or SIP/telephony voice minutes), those
            provider usage fees are billed transparently on your accounts and scoped
            before rollout.
          </p>
        </div>
      </div>
    </section>
  );
}
