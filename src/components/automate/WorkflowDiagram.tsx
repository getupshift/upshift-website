"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Bell,
  CheckCircle2,
  Database,
  FileInput,
  GitBranch,
  Play,
  Pause,
  Send,
} from "lucide-react";
import type { AutomateWorkflowStep } from "@/data/automate";
import { cn } from "@/lib/cn";

const STEP_ICONS = [FileInput, GitBranch, Database, Bell, Send];

export function WorkflowDiagram({
  steps,
  title = "Website Enquiry to Follow-up",
  eyebrow = "Illustrative Workflow Demonstration",
  compact = false,
}: {
  steps: AutomateWorkflowStep[];
  title?: string;
  eyebrow?: string;
  compact?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % steps.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [playing, prefersReducedMotion, steps.length]);

  const current = steps[activeIdx] ?? steps[0];

  return (
    <div
      className={cn(
        "rounded-[24px] border border-[#C8D4BD] bg-[#F7FAF3] shadow-[0_18px_50px_-34px_rgba(17,26,20,0.16)]",
        compact ? "p-5 sm:p-6" : "p-5 sm:p-8"
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CFD9C5] pb-4">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#3D5200]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7D9D00]" />
            {eyebrow}
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold text-[#111A14] sm:text-xl">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-[#CFD9C5] bg-[#E8EFE1] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#34463A] sm:inline-block">
            Not a live external flow
          </span>
          {!prefersReducedMotion ? (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause workflow animation" : "Play workflow animation"}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C8D4BD] bg-white px-3 py-1.5 text-xs font-medium text-[#111A14] transition-colors hover:border-[#121C15]"
            >
              {playing ? <Pause size={12} /> : <Play size={12} />}
              <span>{playing ? "Pause" : "Play"}</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Connected Nodes */}
      <div className="mt-7 flex flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-1.5">
        {steps.map((step, idx) => {
          const Icon = STEP_ICONS[idx % STEP_ICONS.length];
          const isActive = idx === activeIdx;
          const isCompleted = idx < activeIdx;

          return (
            <div key={step.id} className="flex flex-1 flex-col items-center lg:flex-row">
              <button
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setPlaying(false);
                }}
                aria-pressed={isActive}
                className={cn(
                  "group relative flex w-full items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all duration-200 lg:min-h-[118px] lg:flex-col lg:items-start lg:justify-between",
                  isActive
                    ? "border-[#121C15] bg-[#121C15] text-[#F1F5EC] shadow-[0_14px_30px_-18px_rgba(18,28,21,0.5)]"
                    : isCompleted
                      ? "border-[#B8C9A6] bg-[#EDF7CC]/80 text-[#111A14] hover:border-[#7D9D00]"
                      : "border-[#CFD9C5] bg-white text-[#111A14] hover:border-[#8BA07E]"
                )}
              >
                <div className="flex shrink-0 items-center justify-between gap-2 lg:w-full">
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
                      isActive
                        ? "border-[#D1F033]/50 bg-[#D1F033] text-[#050505]"
                        : isCompleted
                          ? "border-[#B8C9A6] bg-white text-[#334500]"
                          : "border-[#CFD9C5] bg-[#F1F5EC] text-[#111A14]"
                    )}
                  >
                    {isCompleted ? <CheckCircle2 size={16} /> : <Icon size={16} />}
                  </span>
                  <span
                    className={cn(
                      "hidden font-mono text-[10px] font-semibold lg:inline-block",
                      isActive ? "text-[#D1F033]" : "text-[#6B7E71]"
                    )}
                  >
                    0{idx + 1}
                  </span>
                </div>

                <div className="min-w-0 flex-1 lg:mt-3 lg:w-full">
                  <p className="font-display text-sm font-semibold leading-snug lg:truncate">
                    {step.label}
                  </p>
                  <p
                    className={cn(
                      "text-[11.5px] leading-snug lg:truncate",
                      isActive ? "text-[#C9D6C3]" : "text-[#4A5D50]"
                    )}
                  >
                    {step.sublabel}
                  </p>
                </div>

                <span
                  className={cn(
                    "shrink-0 font-mono text-[10.5px] font-semibold lg:hidden",
                    isActive ? "text-[#D1F033]" : "text-[#6B7E71]"
                  )}
                >
                  0{idx + 1}
                </span>
              </button>

              {idx < steps.length - 1 ? (
                <>
                  {/* Mobile vertical connector */}
                  <div className="flex h-6 items-center justify-center lg:hidden" aria-hidden="true">
                    <div className="relative flex h-full w-px items-center justify-center bg-[#CFD9C5]">
                      {!prefersReducedMotion && isActive ? (
                        <motion.span
                          initial={{ y: -8, opacity: 0 }}
                          animate={{ y: 8, opacity: [0, 1, 0] }}
                          transition={{ duration: 0.9, repeat: Infinity }}
                          className="h-2.5 w-1 rounded-full bg-[#7D9D00]"
                        />
                      ) : null}
                    </div>
                    <ArrowDown size={12} className="-ml-[6.5px] mt-3 text-[#6B7E71]" />
                  </div>

                  {/* Desktop horizontal connector */}
                  <div
                    className="relative hidden w-6 shrink-0 items-center justify-center lg:flex"
                    aria-hidden="true"
                  >
                    <div className="h-[2px] w-full bg-[#CFD9C5]">
                      <motion.div
                        animate={{ scaleX: isCompleted || isActive ? 1 : 0 }}
                        transition={{ duration: 0.3 }}
                        className="h-full w-full origin-left bg-[#8DAD00]"
                      />
                    </div>
                    {!prefersReducedMotion && isActive ? (
                      <motion.span
                        initial={{ x: -8, opacity: 0 }}
                        animate={{ x: 8, opacity: [0, 1, 0] }}
                        transition={{ duration: 0.9, repeat: Infinity }}
                        className="absolute h-2 w-2 rounded-full bg-[#D1F033] ring-2 ring-[#121C15]/25"
                      />
                    ) : null}
                    <ArrowRight size={11} className="absolute -right-0.5 text-[#6B7E71]" />
                  </div>
                </>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Selected Step Detail Inspector */}
      <div className="mt-6 grid gap-4 rounded-2xl border border-[#CFD9C5] bg-[#E8EFE1] p-4 sm:grid-cols-12 sm:items-center sm:p-5">
        <div className="sm:col-span-8">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#334500]">
            Step 0{activeIdx + 1} · {current.label}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#26342A]">
            {current.detail}
          </p>
        </div>
        <div className="sm:col-span-4 sm:text-right">
          <span className="inline-block rounded-lg border border-[#C8D4BD] bg-white px-3 py-2 font-mono text-[11px] text-[#111A14]">
            {current.examplePayload}
          </span>
        </div>
      </div>
    </div>
  );
}
