"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { SiteImage } from "../SiteImage";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";
import { cn } from "@/utils/cn";

export function Gallery({
  images: all,
  title = "Gallery",
  limit,
  moreHref,
  showHeading = true,
}: {
  images: string[];
  title?: string;
  /** Show only the first N photos (e.g. a preview on the home page). */
  limit?: number;
  /** Adds a "View full gallery" button linking here. */
  moreHref?: string;
  showHeading?: boolean;
}) {
  const images = limit ? all.slice(0, limit) : all;
  const [active, setActive] = useState<number | null>(null);
  const count = images.length;
  const go = (d: number) => setActive((a) => (a === null ? a : (a + d + count) % count));

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") setActive((a) => (a === null ? a : (a + 1) % count));
      if (e.key === "ArrowLeft") setActive((a) => (a === null ? a : (a - 1 + count) % count));
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [active, count]);

  if (count === 0) return null;

  return (
    <section id="gallery" className="scroll-mt-24 bg-ivory-200/60 py-24 sm:py-32">
      <div className="container-lux">
        {showHeading && (
        <SectionHeading
          eyebrow={title}
          title={
            <>
              Life at <em className="text-burgundy-700">Stitch &amp; Style</em>
            </>
          }
          description="Moments from our classes, celebrations, certificate days and the boutique in Shubhkhera, Paonta Sahib."
        />
        )}
        <div className={cn("columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4", showHeading && "mt-14")}>
          {images.map((src, i) => (
            <Reveal key={src + i} delay={(i % 4) * 0.06} className="break-inside-avoid">
              <button
                onClick={() => setActive(i)}
                className={cn("group relative block w-full overflow-hidden rounded-2xl", i % 3 === 0 ? "aspect-[3/4]" : i % 3 === 1 ? "aspect-square" : "aspect-[4/5]")}
                aria-label={`Open gallery image ${i + 1}`}
                data-cursor="explore"
              >
                <SiteImage src={src} alt={`Stitch and Style gallery photo ${i + 1}`} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-burgundy-950/50 via-burgundy-950/0 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
                <span className="absolute bottom-3 right-3 grid size-9 translate-y-2 place-items-center rounded-full bg-ivory-50/90 text-burgundy-800 opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <Expand className="size-4" />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
        {moreHref && (
          <Reveal className="mt-12 text-center">
            <ButtonLink href={moreHref} variant="outline" icon={<ArrowRight className="size-4" />}>
              View full gallery ({all.length} photos)
            </ButtonLink>
          </Reveal>
        )}
      </div>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-burgundy-950/95 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Image viewer"
          >
            <button className="absolute right-5 top-5 text-ivory-100" aria-label="Close" onClick={() => setActive(null)}>
              <X className="size-7" />
            </button>
            <button className="absolute left-3 p-3 text-ivory-100 sm:left-8" aria-label="Previous" onClick={(e) => (e.stopPropagation(), go(-1))}>
              <ChevronLeft className="size-8" />
            </button>
            <motion.div key={active} initial={{ scale: 0.97, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="relative h-[80vh] w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
              <SiteImage src={images[active]!} alt={`Gallery image ${active + 1}`} fill sizes="90vw" className="object-contain" />
            </motion.div>
            <button className="absolute right-3 p-3 text-ivory-100 sm:right-8" aria-label="Next" onClick={(e) => (e.stopPropagation(), go(1))}>
              <ChevronRight className="size-8" />
            </button>
            <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs tracking-[0.3em] text-ivory-200/70">
              {active + 1} / {count}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
