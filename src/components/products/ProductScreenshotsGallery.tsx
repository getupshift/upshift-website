"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Expand, X } from "lucide-react";
import type {
  ProductMockupVariant,
  ProductStatus,
  PublicProductScreenshot,
} from "@/lib/products-shared";
import { ProductMockup } from "@/components/products/ProductMockup";

export function ProductScreenshotsGallery({
  screenshots,
  productName,
  mockupVariant,
  status,
}: {
  screenshots: PublicProductScreenshot[];
  productName: string;
  mockupVariant: ProductMockupVariant;
  status: ProductStatus;
}) {
  const [activeShot, setActiveShot] = useState<PublicProductScreenshot | null>(null);

  if (screenshots.length === 0) {
    const secondaryVariants: ProductMockupVariant[] = [
      mockupVariant,
      mockupVariant === "automate" ? "insights" : "automate",
    ];
    return (
      <div className="space-y-4">
        <div className="grid gap-6 md:grid-cols-2">
          {secondaryVariants.map((variant, idx) => (
            <div
              key={`${variant}-${idx}`}
              className="rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_12px_36px_-26px_rgba(15,23,42,0.16)]"
            >
              <ProductMockup
                variant={variant}
                status={status}
                name={idx === 0 ? `${productName} — Primary View` : `${productName} — Workflow & Ops View`}
                compact
              />
              <div className="mt-3.5 px-1">
                <p className="font-medium text-sm text-slate-900">
                  {idx === 0 ? "Core Workspace Concept" : "Operational Integration Concept"}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Illustrative interface preview — live product screenshots will appear here once uploaded in the admin panel.
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2">
        {screenshots.map((shot) => {
          const isOptimizedHost =
            shot.url.startsWith("/") ||
            shot.url.includes("wlmbqpkniyctzgxxxdzu.supabase.co");
          return (
          <button
            key={shot.id}
            type="button"
            onClick={() => setActiveShot(shot)}
            className="group overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-[0_12px_36px_-26px_rgba(15,23,42,0.16)] transition-all hover:border-slate-300 hover:shadow-[0_18px_46px_-24px_rgba(15,23,42,0.22)]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
              <Image
                src={shot.url}
                alt={shot.alt}
                fill
                unoptimized={!isOptimizedHost}
                sizes="(max-width: 768px) 100vw, 640px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-900/10 bg-white/90 text-slate-700 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                <Expand size={14} />
              </span>
            </div>
            <div className="p-5">
              <p className="font-medium text-sm text-slate-950">{shot.title}</p>
              {shot.caption ? (
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{shot.caption}</p>
              ) : null}
            </div>
          </button>
          );
        })}
      </div>

      <AnimatePresence>
        {activeShot ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeShot.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveShot(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveShot(null)}
                aria-label="Close preview"
                className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-sm hover:bg-slate-100"
              >
                <X size={16} />
              </button>
              <div className="relative aspect-[16/10] w-full bg-slate-100">
                <Image
                  src={activeShot.url}
                  alt={activeShot.alt}
                  fill
                  unoptimized={
                    !activeShot.url.startsWith("/") &&
                    !activeShot.url.includes("wlmbqpkniyctzgxxxdzu.supabase.co")
                  }
                  sizes="100vw"
                  className="object-contain"
                />
              </div>
              <div className="border-t border-slate-100 px-6 py-4">
                <p className="font-semibold text-sm text-slate-950">{activeShot.title}</p>
                {activeShot.caption ? (
                  <p className="mt-0.5 text-xs text-slate-500">{activeShot.caption}</p>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
