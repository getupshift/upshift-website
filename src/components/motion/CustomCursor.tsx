"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { isLightRoute } from "@/lib/divisions";

function subscribePointer(callback: () => void) {
  const mq1 = window.matchMedia("(pointer: fine)");
  const mq2 = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq1.addEventListener("change", callback);
  mq2.addEventListener("change", callback);
  return () => {
    mq1.removeEventListener("change", callback);
    mq2.removeEventListener("change", callback);
  };
}

function getPointerEnabled(): boolean {
  return (
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * GPU-composited desktop-only pointer accent (scale/transform only — zero layout thrash).
 */
export function CustomCursor() {
  const pathname = usePathname();
  const isLightPage = isLightRoute(pathname);
  const enabled = useSyncExternalStore(
    subscribePointer,
    getPointerEnabled,
    () => false
  );
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { damping: 34, stiffness: 420, mass: 0.35 });
  const ringY = useSpring(mouseY, { damping: 34, stiffness: 420, mass: 0.35 });

  useEffect(() => {
    if (!enabled) return;

    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible((v) => (v ? v : true));
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = Boolean(
        target.closest(
          "a, button, [role='button'], input, select, textarea, [data-cursor='interactive']"
        )
      );
      setActive((prev) => (prev === interactive ? prev : interactive));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] hidden md:block"
    >
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: active ? 1.6 : 1,
          borderColor: active
            ? isLightPage
              ? "rgba(78, 99, 0, 0.72)"
              : "rgba(209, 240, 51, 0.78)"
            : isLightPage
              ? "rgba(15, 23, 42, 0.28)"
              : "rgba(255, 255, 255, 0.28)",
          backgroundColor: active
            ? isLightPage
              ? "rgba(209, 240, 51, 0.16)"
              : "rgba(209, 240, 51, 0.06)"
            : "rgba(255, 255, 255, 0)",
        }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        className="fixed left-0 top-0 h-7 w-7 rounded-full border will-change-transform"
      />
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: active ? 0 : 1,
        }}
        transition={{ duration: 0.12 }}
        className={
          isLightPage
            ? "fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-slate-900 will-change-transform"
            : "fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-lime will-change-transform"
        }
      />
    </div>
  );
}
