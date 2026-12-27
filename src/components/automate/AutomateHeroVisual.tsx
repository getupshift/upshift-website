"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Activity, ArrowRight, CheckCircle2, Database, GitBranch, Mail, Webhook } from "lucide-react";

const FLOW_NODES = [
  { label: "Web Form", meta: "Validated input", icon: Webhook },
  { label: "Router", meta: "Division tagging", icon: GitBranch },
  { label: "CRM Sync", meta: "PostgreSQL record", icon: Database },
  { label: "Team Alert", meta: "Email + Admin", icon: Mail },
];

export function AutomateHeroVisual() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="overflow-hidden rounded-[26px] border border-[#C8D4BD] bg-[#F7FAF3] shadow-[0_28px_72px_-36px_rgba(17,26,20,0.2)]">
      {/* Top chrome */}
      <div className="flex items-center justify-between gap-2 border-b border-[#CFD9C5] bg-[#E8EFE1] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#121C15] text-[#D1F033]">
            <Activity size={13} />
          </span>
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#111A14]">
            Automation Overview
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#121C15]/15 bg-[#121C15] px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#D1F033]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D1F033]" />
          Illustrative Preview
        </span>
      </div>

      {/* Connected technical rows */}
      <div className="p-5 sm:p-6">
        <div className="space-y-3">
          {FLOW_NODES.map((node, idx) => {
            const Icon = node.icon;
            return (
              <div key={node.label} className="relative">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#CFD9C5] bg-white p-3.5 transition-colors hover:border-[#8BA07E]">
                  <div className="flex items-center gap-3">
                    <span
                      className={
                        idx === 2
                          ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#121C15] text-[#D1F033]"
                          : "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#CFD9C5] bg-[#F1F5EC] text-[#111A14]"
                      }
                    >
                      <Icon size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#111A14]">{node.label}</p>
                      <p className="text-xs text-[#4A5D50]">{node.meta}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#CFD9C5] bg-[#F1F5EC] px-2.5 py-1 font-mono text-[10px] text-[#34463A]">
                    <CheckCircle2 size={11} className="text-[#3D5200]" />
                    Step 0{idx + 1}
                  </span>
                </div>

                {idx < FLOW_NODES.length - 1 ? (
                  <div aria-hidden="true" className="ml-8 flex h-4 items-center">
                    <div className="relative h-full w-[2px] overflow-hidden bg-[#CFD9C5]">
                      {!prefersReducedMotion ? (
                        <motion.span
                          initial={{ y: -12 }}
                          animate={{ y: 24 }}
                          transition={{
                            duration: 1.4,
                            delay: idx * 0.25,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="absolute inset-x-0 top-0 h-3 bg-[#7D9D00]"
                        />
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Summary footer strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#121C15] bg-[#121C15] px-4 py-3.5 text-[#F1F5EC]">
          <div className="flex items-center gap-2 text-xs">
            <span className="h-2 w-2 rounded-full bg-[#D1F033]" />
            <span className="font-medium">Example flow: Enquiry → Tag → CRM → Alert</span>
          </div>
          <a
            href="#workflows"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#D1F033] hover:text-[#E2FA6B]"
          >
            Interactive demo <ArrowRight size={13} />
          </a>
        </div>
      </div>
    </div>
  );
}
