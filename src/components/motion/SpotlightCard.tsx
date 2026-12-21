"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}

/**
 * Dark graphite card with zero-rerender DOM-ref pointer spotlight sheen.
 */
export function SpotlightCard({
  children,
  className,
  glowColor = "rgba(209, 240, 51, 0.1)",
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ref.current || !glowRef.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    glowRef.current.style.opacity = "1";
    glowRef.current.style.background = `radial-gradient(380px circle at ${x}px ${y}px, ${glowColor}, transparent 60%)`;
  };

  const handleLeave = () => {
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn(
        "relative overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#0b0d0c] transition-colors duration-300 hover:border-white/[0.16]",
        className
      )}
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
