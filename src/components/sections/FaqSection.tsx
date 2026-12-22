"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionEyebrow } from "@/components/seo/JsonLd";
import { faqItems, type FaqItem } from "@/data/faqs";
import { cn } from "@/lib/cn";

export function FaqSection({ items }: { items?: FaqItem[] }) {
  const list = items && items.length > 0 ? items : faqItems;
  const [openId, setOpenId] = useState<string | null>(list[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050505] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionEyebrow index="08" label="FAQ" />
              <h2 className="mt-5 font-display text-[clamp(1.9rem,6vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-ink sm:mt-6 sm:leading-[1.03]">
                Questions? Let&apos;s Make{" "}
                <span className="text-ink-muted">Things Clear.</span>
              </h2>
              <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-ink-muted sm:mt-5 sm:text-[15px]">
                Straight answers to common questions about how we work, modern
                search visibility, automation, and getting a project underway.
              </p>
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {list.map((item, idx) => {
                const isOpen = openId === item.id;
                const buttonId = `faq-trigger-${item.id}`;
                const panelId = `faq-panel-${item.id}`;

                return (
                  <div key={item.id} className="py-1">
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() =>
                          setOpenId((prev) => (prev === item.id ? null : item.id))
                        }
                        className="group flex w-full items-start justify-between gap-4 py-4 text-left transition-colors sm:gap-6 sm:py-5"
                      >
                        <div className="flex items-start gap-3 sm:gap-4">
                          <span
                            className={cn(
                              "mt-1 font-mono text-[11px] tabular-nums transition-colors",
                              isOpen ? "text-lime" : "text-ink-subtle"
                            )}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={cn(
                              "font-display text-[17px] font-medium tracking-[-0.015em] transition-colors sm:text-xl",
                              isOpen
                                ? "text-ink"
                                : "text-ink/85 group-hover:text-ink"
                            )}
                          >
                            {item.question}
                          </span>
                        </div>

                        <span
                          className={cn(
                            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                            isOpen
                              ? "border-lime/45 bg-lime/[0.1] text-lime"
                              : "border-white/[0.12] text-ink-muted group-hover:border-white/[0.25] group-hover:text-ink"
                          )}
                        >
                          {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pl-0 pr-2 text-[14.5px] leading-relaxed text-ink-muted sm:pb-6 sm:pl-9 sm:pr-12 sm:text-[15px]">
                            {item.answer}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
