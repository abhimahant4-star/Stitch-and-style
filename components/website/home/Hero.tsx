"use client";

import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgeCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { SiteImage } from "../SiteImage";
import type { SiteSettings } from "@/types";
import { IMAGES } from "@/lib/constants";
import { HeroCanvas } from "../three/HeroCanvas";
import { Magnetic } from "../motion/Magnetic";

export function Hero({ settings }: { settings: SiteSettings }) {
  const reduce = useReducedMotion();
  const [scene, setScene] = useState(false);
  const onEnabled = useCallback((v: boolean) => setScene(v), []);
  const fade = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <section className="fabric-velvet relative isolate flex min-h-[100svh] items-end overflow-hidden bg-burgundy-950 pb-16 pt-36 sm:items-center sm:pb-24">
      <motion.div className={`absolute inset-0 -z-20 transition-opacity duration-1000 ${scene ? "opacity-30" : "opacity-100"}`} initial={reduce ? false : { scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: "easeOut" }}>
        <SiteImage src={settings.hero.image || IMAGES.sewingClass} alt="Students at work in the Stitch and Style sewing studio" fill priority sizes="100vw" className="object-cover" />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-burgundy-950/95 via-burgundy-950/75 to-burgundy-950/20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-burgundy-950/90 via-transparent to-transparent" />
      <HeroCanvas onEnabled={onEnabled} />

      <div className="container-lux">
        <div className="flex flex-col lg:flex-row lg:items-center lg:gap-6">
        {/* Phones/tablets: the machine sits above the heading. Narrow laptops: beside it. */}
        <HeroCanvas layout="inline" className="-mt-6 mb-4 sm:-mt-4 sm:mb-6 lg:order-last lg:my-0" />
        <div className="max-w-3xl min-w-0 lg:flex-1 xl:max-w-2xl">
          <motion.p {...fade(0.1)} className="eyebrow flex items-center gap-3 text-gold-300">
            <span className="h-px w-10 bg-gold-400" /> Fashion Academy · Bespoke Boutique
          </motion.p>
          <motion.h1 {...fade(0.25)} className="mt-6 text-[2.9rem] leading-[1.02] text-ivory-50 sm:text-7xl lg:text-[5rem]">
            {settings.hero.title}
          </motion.h1>
          <motion.p {...fade(0.4)} className="mt-7 max-w-xl text-base leading-relaxed text-ivory-200/85 sm:text-lg">
            {settings.hero.subtitle}
          </motion.p>
          <motion.div {...fade(0.55)} className="mt-10 flex flex-wrap gap-3">
            <Magnetic>
              <ButtonLink href="/courses" size="lg" variant="gold" icon={<ArrowRight className="size-4" />}>
              Explore Courses
            </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href="/contact" size="lg" variant="light">
              Contact Us
            </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href="/certificate" size="lg" variant="light" icon={<BadgeCheck className="size-4" />}>
              Verify Certificate
            </ButtonLink>
            </Magnetic>
          </motion.div>
        </div>
        </div>

        {settings.stats.length > 0 && (
          <motion.dl
            {...fade(0.75)}
            className="mt-16 grid max-w-4xl grid-cols-2 xl:max-w-2xl gap-px overflow-hidden rounded-2xl border border-ivory-50/10 bg-ivory-50/10 backdrop-blur-md sm:grid-cols-4"
          >
            {settings.stats.map((s) => (
              <div key={s.label} className="bg-burgundy-950/40 px-5 py-5">
                <dt className="text-[0.68rem] uppercase tracking-[0.2em] text-ivory-200/60">{s.label}</dt>
                <dd className="mt-1 font-serif text-3xl text-gold-200">{s.value}</dd>
              </div>
            ))}
          </motion.dl>
        )}
      </div>
    </section>
  );
}
