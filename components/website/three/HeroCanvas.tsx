"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useCapabilities } from "@/hooks/useCapabilities";

// Three.js is only downloaded when this actually renders (desktop + WebGL + motion allowed)
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => null });

/** Lazy, self-pausing wrapper for the hero 3D scene. Calls onEnabled so the hero can adapt its backdrop. */
export function HeroCanvas({ onEnabled }: { onEnabled?: (enabled: boolean) => void }) {
  const caps = useCapabilities();
  const ref = useRef<HTMLDivElement>(null);
  const [idle, setIdle] = useState(false);
  const [active, setActive] = useState(true);
  const enabled = caps.ready && caps.desktop && caps.webgl && !caps.reducedMotion;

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

  return (
    <div ref={ref} className="absolute inset-0 -z-10" aria-hidden>
      {enabled && idle && (
        <motion.div className="h-full w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
          <HeroScene active={active} />
        </motion.div>
      )}
    </div>
  );
}
