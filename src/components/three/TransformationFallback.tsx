"use client";

import {
  Database,
  Globe,
  Palette,
  ScanLine,
  Search,
  Unlink,
  Workflow,
} from "lucide-react";
import {
  UPSHIFT_ARROW_PATH,
  UPSHIFT_RIBBON_PATH,
} from "@/components/brand/BrandMark";
import { cn } from "@/lib/cn";

interface FallbackProps {
  progress: number;
}

const CAPABILITIES = [
  { label: "Websites", Icon: Globe, x: "0%", y: "-34%" },
  { label: "Search", Icon: Search, x: "34%", y: "-12%" },
  { label: "Branding", Icon: Palette, x: "22%", y: "26%" },
  { label: "AI Auto", Icon: Workflow, x: "-22%", y: "26%" },
  { label: "Systems", Icon: Database, x: "-34%", y: "-12%" },
];

export function TransformationFallback({ progress }: FallbackProps) {
  const p = Math.max(0, Math.min(1, progress));
  const stage =
    p < 0.19 ? 0 : p < 0.39 ? 1 : p < 0.59 ? 2 : p < 0.72 ? 3 : 4;
  const launch = Math.max(0, Math.min(1, (p - 0.88) / 0.12));
  const launchEase = launch * launch * (3 - 2 * launch);

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.16)_0%,transparent_70%)] transition-opacity duration-300"
        style={{ opacity: 0.4 + p * 0.55 }}
      />

      <div
        className={cn(
          "absolute flex h-72 w-72 items-center justify-center transition-all duration-500",
          stage <= 1 ? "scale-100 opacity-100" : "scale-75 opacity-0"
        )}
      >
        {[
          { label: "Legacy Site", cls: "-translate-x-16 -translate-y-16 -rotate-6" },
          { label: "Spreadsheets", cls: "translate-x-16 -translate-y-12 rotate-6" },
          { label: "Manual Inbox", cls: "-translate-x-14 translate-y-14 rotate-3" },
          { label: "Disconnected DB", cls: "translate-x-14 translate-y-16 -rotate-6" },
        ].map((item) => (
          <div
            key={item.label}
            className={cn(
              "absolute flex items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-all duration-500",
              stage === 1
                ? "border-lime/40 bg-[#0d110d] text-lime-bright"
                : "border-amber-400/25 bg-[#121110] text-ink-muted",
              item.cls
            )}
          >
            {stage === 1 ? (
              <ScanLine size={12} className="text-lime" />
            ) : (
              <Unlink size={12} className="text-amber-300" />
            )}
            <span>{item.label}</span>
          </div>
        ))}

        {stage === 1 ? (
          <div className="absolute inset-x-0 h-0.5 bg-lime shadow-[0_0_20px_#d1f033]" />
        ) : null}
      </div>

      <div
        className={cn(
          "absolute flex h-80 w-80 items-center justify-center transition-all duration-500",
          stage === 2 || stage === 3 ? "scale-100 opacity-100" : "scale-75 opacity-0"
        )}
      >
        <div
          className={cn(
            "absolute h-64 w-64 rounded-full border transition-all duration-500",
            stage === 3 ? "border-lime/55 bg-lime/[0.04]" : "border-white/[0.12] border-dashed"
          )}
        />
        <div className="absolute flex h-12 w-12 items-center justify-center rounded-full border border-lime/50 bg-[#0c100c] font-mono text-[10px] font-semibold text-lime shadow-[0_0_26px_rgba(209,240,51,0.3)]">
          HUB
        </div>
        {CAPABILITIES.map(({ label, Icon, x, y }) => (
          <div
            key={label}
            className="absolute flex flex-col items-center gap-1 rounded-2xl border border-white/[0.14] bg-[#0b0e0b] px-3 py-2 text-ink"
            style={{ transform: `translate(${x}, ${y})` }}
          >
            <Icon size={16} className="text-lime" />
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-muted">
              {label}
            </span>
          </div>
        ))}
      </div>

      <div
        className={cn(
          "absolute flex flex-col items-center justify-center transition-opacity duration-500",
          stage === 4 ? "opacity-100" : "scale-75 opacity-0"
        )}
        style={{
          transform: "translate3d(0, -48px, 0)",
        }}
      >
        <div className="relative flex h-28 w-44 items-center justify-center overflow-visible rounded-[28px] border border-lime/35 bg-[#0b0d0c]/95 shadow-[0_0_50px_rgba(209,240,51,0.2)] sm:h-36 sm:w-56">
          <svg
            width={126}
            height={47}
            viewBox="0 0 170 63"
            fill="none"
            className="overflow-visible"
          >
            <path d={UPSHIFT_RIBBON_PATH} fill="#D1F033" />
            {launchEase > 0.04 ? (
              <line
                x1="104"
                y1="40"
                x2={104 + launchEase * 12}
                y2={40 - launchEase * 130}
                stroke="#D1F033"
                strokeWidth="3"
                strokeLinecap="round"
                opacity={0.75}
              />
            ) : null}
            <g
              style={{
                transform: `translate(${launchEase * 14}px, ${-launchEase * 130}px) rotate(${-launchEase * 16}deg)`,
                transformOrigin: "100px 44px",
              }}
            >
              <path
                d={UPSHIFT_ARROW_PATH}
                fill={launchEase > 0.05 ? "#F3FFAA" : "#F5F7F2"}
              />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
