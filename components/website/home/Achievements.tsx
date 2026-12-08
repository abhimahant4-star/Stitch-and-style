import type { SiteSettings } from "@/types";
import { IMAGES } from "@/lib/constants";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";
import { SiteImage } from "../SiteImage";
import { RevealImage } from "../motion/RevealImage";

export function Achievements({ achievements, stats }: { achievements: SiteSettings["achievements"]; stats: SiteSettings["stats"] }) {
  if (achievements.length === 0 && stats.length === 0) return null;
  return (
    <section className="py-24 sm:py-32">
      <div className="container-lux">
        <SectionHeading
          eyebrow="Student achievements"
          title={
            <>
              Our students don&apos;t just graduate — <em className="text-burgundy-700">they launch</em>
            </>
          }
        />
        {stats.length > 0 && (
          <Reveal className="mt-14 grid grid-cols-2 divide-burgundy-200/60 border-y border-burgundy-200/60 sm:grid-cols-4 sm:divide-x">
            {stats.map((s) => (
              <div key={s.label} className="px-4 py-8 text-center">
                <p className="font-serif text-5xl text-burgundy-700">{s.value}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.2em] text-charcoal-500">{s.label}</p>
              </div>
            ))}
          </Reveal>
        )}
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {achievements.map((a, i) => (
            <Reveal key={a.title} delay={i * 0.1}>
              <article className="group">
                <RevealImage className="aspect-[4/3] rounded-2xl" delay={i * 0.1}>
                  <SiteImage src={a.image || IMAGES.annualFunction} alt={a.title} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                </RevealImage>
                <h3 className="mt-6 text-2xl">{a.title}</h3>
                {a.description && <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{a.description}</p>}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
