"use client";

import { useId } from "react";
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

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const CAPABILITIES = [
  { label: "Websites", Icon: Globe, x: 0, y: -92 },
  { label: "Search", Icon: Search, x: 96, y: -32 },
  { label: "Branding", Icon: Palette, x: 64, y: 74 },
  { label: "AI Auto", Icon: Workflow, x: -64, y: 74 },
  { label: "Systems", Icon: Database, x: -96, y: -32 },
];

export function TransformationFallback({ progress }: FallbackProps) {
  const uid = useId().replace(/:/g, "");
  const p = clamp(progress);

  const legacyVis = 1 - smoothstep(0.39, 0.49, p);
  const diagnose = smoothstep(0.18, 0.34, p);
  const capEnter = smoothstep(0.39, 0.54, p);
  const ecosystemLock = smoothstep(0.58, 0.72, p);
  const finaleMerge = smoothstep(0.68, 0.78, p);
  const logoReveal = smoothstep(0.7, 0.81, p);
  const arrowCharge = smoothstep(0.84, 0.89, p) * (1 - smoothstep(0.89, 0.93, p));
  const launchRaw = smoothstep(0.89, 1.0, p);
  const launchEase = launchRaw * launchRaw * (2.2 - 1.2 * launchRaw);
  const beamAlpha = smoothstep(0.89, 0.93, p);

  const ribbonGradId = `${uid}-ribbon`;
  const arrowGradId = `${uid}-arrow`;
  const arrowLaunchGradId = `${uid}-arrow-launch`;
  const glowFilterId = `${uid}-glow`;

  const scanY = Math.sin(p * 26) * 86;
  const ringRotate = p * 34;

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      {/* Lift upper stage cleanly above bottom copy on mobile/tablet */}
      <div className="relative flex h-full w-full -translate-y-[10vh] items-center justify-center lg:translate-y-0 lg:translate-x-[10vw]">
        <div
          className="h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.16)_0%,transparent_70%)] sm:h-96 sm:w-96"
          style={{
            opacity: (0.4 + p * 0.55) * (1 - logoReveal * 0.15),
          }}
        />

        {/* Stages 01 & 02: Disconnected Legacy Tools + Diagnostic Scanner */}
        <div
          className="pointer-events-none absolute flex h-64 w-72 items-center justify-center sm:h-72 sm:w-80"
          style={{
            opacity: legacyVis,
            transform: `scale(${0.82 + legacyVis * 0.18})`,
            visibility: legacyVis > 0.01 ? "visible" : "hidden",
          }}
        >
          {[
            { label: "Legacy Site", bx: -68, by: -64, ex: -82, ey: -80, rot: -6 },
            { label: "Spreadsheets", bx: 68, by: -50, ex: 80, ey: -64, rot: 6 },
            { label: "Manual Inbox", bx: -62, by: 54, ex: -78, ey: 72, rot: 3 },
            { label: "Siloed DB", bx: 62, by: 62, ex: 78, ey: 78, rot: -6 },
          ].map((item) => {
            const x = item.bx + (item.ex - item.bx) * diagnose;
            const y = item.by + (item.ey - item.by) * diagnose;
            const r = item.rot * (1 - diagnose * 0.65);
            return (
              <div
                key={item.label}
                className={cn(
                  "absolute flex items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors duration-300 sm:text-[10px]",
                  diagnose > 0.25
                    ? "border-lime/40 bg-[#0d110d] text-lime-bright"
                    : "border-amber-400/25 bg-[#121110] text-ink-muted"
                )}
                style={{
                  transform: `translate3d(${x}px, ${y}px, 0) rotate(${r}deg)`,
                }}
              >
                {diagnose > 0.25 ? (
                  <ScanLine size={12} className="text-lime" />
                ) : (
                  <Unlink size={12} className="text-amber-300" />
                )}
                <span>{item.label}</span>
              </div>
            );
          })}

          {diagnose > 0.05 ? (
            <div
              className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-lime to-transparent shadow-[0_0_20px_#d1f033]"
              style={{
                opacity: diagnose,
                transform: `translate3d(0, ${scanY}px, 0)`,
              }}
            />
          ) : null}
        </div>

        {/* Stages 03 & 04: 5 Connected Disciplines -> Unified Ecosystem */}
        <div
          className="pointer-events-none absolute flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80"
          style={{
            opacity: capEnter * (1 - finaleMerge),
            transform: `scale(${0.78 + capEnter * 0.22 - finaleMerge * 0.18})`,
            visibility: capEnter * (1 - finaleMerge) > 0.01 ? "visible" : "hidden",
          }}
        >
          <div
            className={cn(
              "absolute h-56 w-56 rounded-full border transition-colors duration-300 sm:h-64 sm:w-64",
              ecosystemLock > 0.35
                ? "border-lime/55 bg-lime/[0.04]"
                : "border-dashed border-white/[0.14]"
            )}
          />
          <svg
            viewBox="-140 -140 280 280"
            className="pointer-events-none absolute h-full w-full"
          >
            {CAPABILITIES.map((cap) => (
              <line
                key={cap.label}
                x1="0"
                y1="0"
                x2={cap.x * (1 - ecosystemLock * 0.1)}
                y2={cap.y * (1 - ecosystemLock * 0.1)}
                stroke="#d1f033"
                strokeWidth="1.5"
                strokeOpacity={0.5 + ecosystemLock * 0.35}
              />
            ))}
          </svg>
          <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-lime/50 bg-[#0c100c] font-mono text-[10px] font-semibold text-lime shadow-[0_0_26px_rgba(209,240,51,0.3)]">
            HUB
          </div>
          {CAPABILITIES.map(({ label, Icon, x, y }) => {
            const tighten = 1 - ecosystemLock * 0.1;
            return (
              <div
                key={label}
                className="absolute flex flex-col items-center gap-1 rounded-2xl border border-white/[0.14] bg-[#0b0e0b] px-2.5 py-1.5 text-ink sm:px-3 sm:py-2"
                style={{
                  transform: `translate3d(${x * tighten}px, ${y * tighten}px, 0)`,
                }}
              >
                <Icon size={15} className="text-lime" />
                <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink-muted sm:text-[9px]">
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stage 05 — Matches desktop 3D Stage 05 composition: open floating metallic UP emblem
          inside concentric slate + electric-lime halo rings, NO rectangular card border */}
      <div
        className="pointer-events-none absolute inset-0 flex -translate-y-[10.5vh] items-center justify-center lg:-translate-y-[11vh]"
        style={{
          opacity: logoReveal,
          visibility: logoReveal > 0.01 ? "visible" : "hidden",
        }}
      >
        <div
          className="relative flex aspect-square w-[min(86vw,380px)] items-center justify-center sm:w-[min(64vw,430px)] lg:w-[440px]"
          style={{
            transform: `scale(${0.76 + logoReveal * 0.24})`,
          }}
        >
          {/* Concentric Halo Rings matching ringsRef in TransformationCanvas.tsx */}
          <svg
            viewBox="0 0 360 360"
            fill="none"
            className="absolute inset-0 h-full w-full"
            style={{
              transform: `rotate(${ringRotate}deg)`,
            }}
          >
            {/* Full thin metallic slate inner ring */}
            <circle
              cx="180"
              cy="180"
              r="146"
              stroke="#879088"
              strokeOpacity={0.55}
              strokeWidth="1.4"
            />
            {/* Partial electric-lime outer halo arc */}
            <circle
              cx="180"
              cy="180"
              r="167"
              stroke="#d1f033"
              strokeOpacity={0.85}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray="734 316"
              transform="rotate(-24 180 180)"
            />
          </svg>

          {/* Soft ambient glow behind floating UP monogram */}
          <div className="absolute h-[55%] w-[82%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(209,240,51,0.22)_0%,transparent_72%)]" />

          {/* Floating 3D-shaded UP Ribbon + Detaching Shift Arrow */}
          <svg
            viewBox="0 0 170 63"
            fill="none"
            className="relative z-10 h-auto w-[72%] overflow-visible"
            style={{
              filter: `drop-shadow(0 0 ${14 + launchRaw * 10}px rgba(209,240,51,${0.18 + arrowCharge * 0.16 + launchRaw * 0.18}))`,
            }}
          >
            <defs>
              <linearGradient
                id={ribbonGradId}
                x1="10"
                y1="4"
                x2="155"
                y2="60"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#e8ff74" />
                <stop offset="52%" stopColor="#d1f033" />
                <stop offset="100%" stopColor="#8fad0f" />
              </linearGradient>
              <linearGradient
                id={arrowGradId}
                x1="82"
                y1="26"
                x2="124"
                y2="60"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="65%" stopColor="#eef2ea" />
                <stop offset="100%" stopColor="#c7d0c4" />
              </linearGradient>
              <linearGradient
                id={arrowLaunchGradId}
                x1="82"
                y1="26"
                x2="124"
                y2="60"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#f8ffbf" />
                <stop offset="55%" stopColor="#e4ff5e" />
                <stop offset="100%" stopColor="#d1f033" />
              </linearGradient>
              <filter id={glowFilterId} x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle 3D extruded bevel depth layers for UP ribbon */}
            <g transform="translate(1.8 2.6)" opacity="0.55">
              <path d={UPSHIFT_RIBBON_PATH} fill="#506207" />
            </g>
            <g transform="translate(0.9 1.3)" opacity="0.72">
              <path d={UPSHIFT_RIBBON_PATH} fill="#768f0b" />
            </g>
            <path d={UPSHIFT_RIBBON_PATH} fill={`url(#${ribbonGradId})`} />

            {/* Tapered electric-lime tow-beam anchored from arrow to UP socket */}
            {beamAlpha > 0.02 ? (
              <polygon
                points={`${98 - launchEase * 1},43 ${104 + launchEase * 1},43 ${108 + launchEase * 9},${43 - launchEase * 60} ${102 + launchEase * 9},${43 - launchEase * 60}`}
                fill="#e4ff5e"
                opacity={beamAlpha * 0.65}
                filter={`url(#${glowFilterId})`}
              />
            ) : null}

            {/* Official bent shift arrow — matches desktop 3D charge recoil & upward-right launch */}
            <g
              style={{
                transform: `translate(${-arrowCharge * 2.4 + launchEase * 9}px, ${arrowCharge * 5.6 - launchEase * 60}px) rotate(${-launchEase * 20}deg) scale(${1 + arrowCharge * 0.06 + launchEase * 0.14})`,
                transformOrigin: "102px 44px",
              }}
            >
              <g transform="translate(1.4 2.1)" opacity="0.5">
                <path d={UPSHIFT_ARROW_PATH} fill="#6b746a" />
              </g>
              <path
                d={UPSHIFT_ARROW_PATH}
                fill={
                  launchRaw > 0.04 || arrowCharge > 0.3
                    ? `url(#${arrowLaunchGradId})`
                    : `url(#${arrowGradId})`
                }
              />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
