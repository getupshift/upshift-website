"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  DIVISION_META,
  SPECIALIZED_DIVISIONS,
  type DivisionId,
} from "@/lib/divisions";
import { cn } from "@/lib/cn";

interface DivisionSwitcherProps {
  activeDivision: DivisionId;
  theme: "dark" | "light";
  surface?: "default" | "sage";
  compact?: boolean;
  onNavigate?: () => void;
  className?: string;
}

export function DivisionSwitcher({
  activeDivision,
  theme,
  surface = "default",
  compact = false,
  onNavigate,
  className,
}: DivisionSwitcherProps) {
  const isLight = theme === "light";
  const isSage = isLight && surface === "sage";

  return (
    <div
      role="group"
      aria-label="Switch UPSHIFT division"
      className={cn(
        "inline-flex items-center rounded-full border p-0.5",
        isSage
          ? "border-[#CFD9C5] bg-[#E3EADA]"
          : isLight
            ? "border-slate-200 bg-slate-100/90"
            : "border-white/[0.11] bg-white/[0.04]",
        className
      )}
    >
      {SPECIALIZED_DIVISIONS.map((id) => {
        const meta = DIVISION_META[id];
        const active = activeDivision === id;

        return (
          <Link
            key={id}
            href={meta.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative whitespace-nowrap rounded-full font-medium transition-colors duration-200",
              compact ? "px-2.5 py-1 text-[11.5px]" : "px-3 py-1.5 text-[12px]",
              active
                ? isLight
                  ? "text-white"
                  : "text-[#050505]"
                : isSage
                  ? "text-[#425448] hover:text-[#111A14]"
                  : isLight
                    ? "text-slate-600 hover:text-slate-950"
                    : "text-ink-muted hover:text-ink"
            )}
          >
            {active ? (
              <motion.span
                layoutId={compact ? "division-switcher-pill-mobile" : "division-switcher-pill"}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className={cn(
                  "absolute inset-0 rounded-full",
                  isSage
                    ? "bg-[#121C15]"
                    : isLight
                      ? "bg-[#0D0F12]"
                      : "bg-lime"
                )}
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {active && isLight ? (
                <span className="h-1.5 w-1.5 rounded-full bg-[#D1F033]" />
              ) : null}
              {meta.shortName}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
