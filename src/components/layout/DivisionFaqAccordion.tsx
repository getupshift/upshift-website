"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

export interface DivisionFaqItem {
  question: string;
  answer: string;
}

export function DivisionFaqAccordion({
  items,
  theme,
  surface = "default",
  eyebrow = "FAQ",
  heading,
  headingMuted,
  description,
  id = "faq",
}: {
  items: DivisionFaqItem[];
  theme: "dark" | "light";
  surface?: "default" | "sage";
  eyebrow?: string;
  heading: string;
  headingMuted?: string;
  description: string;
  id?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const isLight = theme === "light";
  const isSage = isLight && surface === "sage";

  return (
    <section
      id={id}
      className={cn(
        "relative border-b py-16 sm:py-24 lg:py-28",
        isSage
          ? "border-[#CFD9C5] bg-[#F1F5EC] text-[#111A14]"
          : isLight
            ? "border-slate-200 bg-white text-slate-950"
            : "border-white/[0.08] bg-[#050505] text-ink"
      )}
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p
                className={cn(
                  "font-mono text-[11px] font-semibold uppercase tracking-[0.2em]",
                  isSage
                    ? "text-[#3D5200]"
                    : isLight
                      ? "text-[#465A00]"
                      : "text-lime"
                )}
              >
                {eyebrow}
              </p>
              <h2
                className={cn(
                  "mt-4 font-display text-[clamp(1.85rem,4.5vw,3.35rem)] font-semibold leading-[1.06] tracking-[-0.032em]",
                  isSage
                    ? "text-[#111A14]"
                    : isLight
                      ? "text-slate-950"
                      : "text-ink"
                )}
              >
                {heading}{" "}
                {headingMuted ? (
                  <span
                    className={
                      isSage
                        ? "text-[#5C7062]"
                        : isLight
                          ? "text-slate-400"
                          : "text-ink-muted"
                    }
                  >
                    {headingMuted}
                  </span>
                ) : null}
              </h2>
              <p
                className={cn(
                  "mt-4 max-w-sm text-[14.5px] leading-relaxed sm:text-[15px]",
                  isSage
                    ? "text-[#425448]"
                    : isLight
                      ? "text-slate-600"
                      : "text-ink-muted"
                )}
              >
                {description}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div
              className={cn(
                "divide-y border-y",
                isSage
                  ? "divide-[#CFD9C5] border-[#CFD9C5]"
                  : isLight
                    ? "divide-slate-200 border-slate-200"
                    : "divide-white/[0.08] border-white/[0.08]"
              )}
            >
              {items.map((item, idx) => {
                const isOpen = openIndex === idx;
                const btnId = `${id}-trigger-${idx}`;
                const panelId = `${id}-panel-${idx}`;

                return (
                  <div key={item.question} className="py-1">
                    <h3>
                      <button
                        id={btnId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                        className="group flex w-full items-start justify-between gap-4 py-4 text-left sm:gap-6 sm:py-5"
                      >
                        <div className="flex items-start gap-3 sm:gap-4">
                          <span
                            className={cn(
                              "mt-1 font-mono text-[11px] tabular-nums transition-colors",
                              isOpen
                                ? isSage
                                  ? "text-[#3D5200]"
                                  : isLight
                                    ? "text-[#465A00]"
                                    : "text-lime"
                                : isSage
                                  ? "text-[#6B7E71]"
                                  : isLight
                                    ? "text-slate-400"
                                    : "text-ink-subtle"
                            )}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={cn(
                              "font-display text-[17px] font-medium tracking-[-0.015em] transition-colors sm:text-xl",
                              isSage
                                ? isOpen
                                  ? "text-[#111A14]"
                                  : "text-[#29382E] group-hover:text-[#111A14]"
                                : isLight
                                  ? isOpen
                                    ? "text-slate-950"
                                    : "text-slate-800 group-hover:text-slate-950"
                                  : isOpen
                                    ? "text-ink"
                                    : "text-ink/85 group-hover:text-ink"
                            )}
                          >
                            {item.question}
                          </span>
                        </div>
                        <span
                          className={cn(
                            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                            isOpen
                              ? isSage
                                ? "border-[#121C15]/15 bg-[#121C15] text-[#D1F033]"
                                : isLight
                                  ? "border-[#D8E79A] bg-[#F5FBE0] text-[#354400]"
                                  : "border-lime/45 bg-lime/[0.1] text-lime"
                              : isSage
                                ? "border-[#C8D4BD] text-[#425448] group-hover:border-[#121C15] group-hover:text-[#111A14]"
                                : isLight
                                  ? "border-slate-200 text-slate-500 group-hover:border-slate-400 group-hover:text-slate-900"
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
                          aria-labelledby={btnId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p
                            className={cn(
                              "pb-5 pl-0 pr-2 text-[14.5px] leading-relaxed sm:pb-6 sm:pl-9 sm:pr-10 sm:text-[15px]",
                              isSage
                                ? "text-[#425448]"
                                : isLight
                                  ? "text-slate-600"
                                  : "text-ink-muted"
                            )}
                          >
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
