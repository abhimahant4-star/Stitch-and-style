"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/** Thin gold reading-progress line at the top of the page. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-gold-300 via-gold-400 to-rose-400 no-print" />;
}
