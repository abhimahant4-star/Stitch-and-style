"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/utils/cn";

/** A short running stitch that sews itself in when it scrolls into view, finished with a needle. */
export function StitchLine({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const reduce = useReducedMotion();
  const color = tone === "light" ? "var(--color-gold-300)" : "var(--color-gold-500)";
  return (
    <span aria-hidden className={cn("flex h-3 items-center", className)}>
      <motion.span
        className="relative block h-3 overflow-hidden"
        initial={reduce ? false : { width: 0 }}
        whileInView={{ width: 88 }}
        viewport={{ once: true, amount: 1 }}
        transition={{ duration: 1.4, ease: [0.45, 0, 0.2, 1], delay: 0.2 }}
        style={reduce ? { width: 88 } : undefined}
      >
        <svg width="88" height="12" viewBox="0 0 88 12" className="absolute left-0 top-0">
          <path d="M1 6 Q 22 1, 44 6 T 87 6" fill="none" stroke={color} strokeWidth="1.6" strokeDasharray="5 4" strokeLinecap="round" />
        </svg>
      </motion.span>
      <svg width="16" height="12" viewBox="0 0 16 12" className="-ml-0.5 shrink-0">
        <line x1="1" y1="6" x2="13" y2="6" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
        <ellipse cx="11.5" cy="6" rx="1.6" ry="0.9" fill="none" stroke={color} strokeWidth="0.8" />
      </svg>
    </span>
  );
}
