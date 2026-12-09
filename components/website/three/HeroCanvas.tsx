"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useCapabilities } from "@/hooks/useCapabilities";
import type { HeroLayout } from "./HeroScene";

// Three.js is only downloaded when this actually renders (WebGL available)
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => null });

/**
 * Wide landscape screens show the machine as a full-hero backdrop beside the heading. Everything
 * else (phones, tablets, narrow or tall laptops) gets it in its own box inside the hero. Keep this
 * query in step with `.hero-3d-inline` in globals.css.
 */
const WIDE_QUERY = "(min-width: 1200px) and (min-aspect-ratio: 13/10)";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/**
 * Lazy, self-pausing wrapper for the hero 3D scene. Render one with layout "backdrop" (absolute, behind
 * the hero) and one with layout "inline" (in the flow); only the one that fits the screen draws.
 * Calls onEnabled so the hero can adapt its backdrop.
 */
export function HeroCanvas({ layout = "backdrop", onEnabled, className = "" }: { layout?: HeroLayout; onEnabled?: (enabled: boolean) => void; className?: string }) {
  const caps = useCapabilities();
  const wide = useMediaQuery(WIDE_QUERY);
  const ref = useRef<HTMLDivElement>(null);
  const [idle, setIdle] = useState(false);
  const [active, setActive] = useState(true);
  const fits = wide !== null && (layout === "backdrop" ? wide : !wide);
  const enabled = caps.ready && caps.webgl && fits;

  useEffect(() => onEnabled?.(enabled && idle), [enabled, idle, onEnabled]);

  // Wait until the browser is idle so the 3D bundle never competes with first paint
  useEffect(() => {
    if (!enabled) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setIdle(true), { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(() => setIdle(true), 600);
    return () => clearTimeout(t);
  }, [enabled]);

  // Stop rendering when the hero is off-screen or the tab is hidden
  useEffect(() => {
    if (!enabled || !ref.current) return;
    let visible = true;
    let onScreen = true;
    const sync = () => setActive(visible && onScreen);
    const io = new IntersectionObserver(([e]) => {
      onScreen = !!e?.isIntersecting;
      sync();
    });
    io.observe(ref.current);
    const onVis = () => {
      visible = document.visibilityState === "visible";
      sync();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [enabled]);

  // The inline box collapses when there is nothing to draw in it (no WebGL)
  const collapsed = layout === "inline" && caps.ready && !caps.webgl;

  return (
    <div
      ref={ref}
      className={layout === "backdrop" ? "absolute inset-0 -z-10" : `hero-3d-inline relative ${collapsed ? "hidden" : ""} ${className}`}
      aria-hidden
    >
      {enabled && idle && (
        <motion.div className="h-full w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
          <HeroScene active={active} layout={layout} still={caps.reducedMotion} />
        </motion.div>
      )}
    </div>
  );
}
