"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * Unveils an image like fabric being drawn back: a clip-path wipe with a gentle settle in scale.
 * The in-view trigger sits on the unclipped outer element — a fully clipped element is not
 * reliably reported as visible by IntersectionObserver.
 */
export function RevealImage({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  const wipe: Variants = {
    hidden: { clipPath: "inset(100% 0% 0% 0%)" },
    show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.1, delay, ease: [0.65, 0, 0.35, 1] } },
  };
  const settle: Variants = {
    hidden: { scale: 1.15 },
    show: { scale: 1, transition: { duration: 1.6, delay, ease: [0.22, 1, 0.36, 1] } },
  };
  return (
    <motion.div
      className={cn("relative", className)}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
    >
      <motion.div className="absolute inset-0 overflow-hidden rounded-[inherit]" variants={wipe}>
        <motion.div className="absolute inset-0" variants={settle}>
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
