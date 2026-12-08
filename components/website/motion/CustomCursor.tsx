"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useCapabilities } from "@/hooks/useCapabilities";

type Mode = "default" | "link" | "cta" | "image" | "explore";

/**
 * Minimal cursor: a small dot plus a soft ring that follows with a slight lag.
 * Only enabled for mouse users without reduced-motion; touch and keyboard users keep the native cursor.
 */
export function CustomCursor() {
  const caps = useCapabilities();
  const enabled = caps.ready && caps.finePointer && !caps.reducedMotion;
  const [mode, setMode] = useState<Mode>("default");
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("cursor-custom");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
    };
    const onOver = (e: Event) => {
      const el = e.target as HTMLElement | null;
      if (!el?.closest) return;
      if (el.closest("input, textarea, select, [contenteditable]")) return setVisible(false);
      setVisible(true);
      if (el.closest('[data-cursor="explore"]')) return setMode("explore");
      if (el.closest('[data-cursor="cta"]')) return setMode("cta");
      if (el.closest("a, button, [role='button'], label")) return setMode("link");
      if (el.closest("img")) return setMode("image");
      setMode("default");
    };
    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      document.documentElement.classList.remove("cursor-custom");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const ringSize = { default: 34, link: 46, cta: 64, image: 56, explore: 84 }[mode];

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[300] no-print">
      <motion.div
        className="absolute left-0 top-0 grid place-items-center rounded-full border"
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: ringSize,
          height: ringSize,
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.85 : 1,
          borderColor: mode === "explore" ? "rgba(233,214,176,0)" : "rgba(180,140,79,0.75)",
          backgroundColor: mode === "explore" ? "rgba(233,214,176,0.95)" : mode === "cta" ? "rgba(201,166,106,0.18)" : "rgba(233,214,176,0)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
      >
        <AnimatePresence>
          {mode === "explore" && (
            <motion.span
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              className="text-[0.62rem] font-medium uppercase tracking-[0.2em] text-burgundy-950"
            >
              Explore
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      <motion.div
        className="absolute left-0 top-0 size-1.5 rounded-full bg-gold-400"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        animate={{ opacity: visible && mode !== "explore" ? 1 : 0 }}
        transition={{ duration: 0.15 }}
      />
    </div>
  );
}
