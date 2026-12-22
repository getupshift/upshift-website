"use client";

import { useSyncExternalStore } from "react";
import { canUseWebGL } from "@/components/three/WebGLErrorBoundary";

export type RenderTier = "fallback" | "mobile" | "tablet" | "desktop";

function subscribe(callback: () => void) {
  window.addEventListener("resize", callback, { passive: true });
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => {
    window.removeEventListener("resize", callback);
    mq.removeEventListener("change", callback);
  };
}

let cachedWidth = -1;
let cachedReduced: boolean | null = null;
let cachedWebGL: boolean | null = null;
let cachedTier: RenderTier = "fallback";

function getSnapshot(): RenderTier {
  const width = window.innerWidth;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (cachedWebGL === null) {
    cachedWebGL = canUseWebGL();
  }
  if (width !== cachedWidth || reduced !== cachedReduced) {
    cachedWidth = width;
    cachedReduced = reduced;
    if (reduced || !cachedWebGL) {
      cachedTier = "fallback";
    } else if (width < 768) {
      cachedTier = "mobile";
    } else if (width < 1100) {
      cachedTier = "tablet";
    } else {
      cachedTier = "desktop";
    }
  }
  return cachedTier;
}

function getServerSnapshot(): RenderTier {
  return "fallback";
}

export function useRenderTier(): RenderTier {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
