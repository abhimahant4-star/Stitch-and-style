import { Quote } from "lucide-react";
import type { SiteSettings } from "@/types";
import { initials } from "@/utils/format";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";

export function Testimonials({ testimonials }: { testimonials: SiteSettings["testimonials"] }) {
  if (testimonials.length === 0) return null;
  return (
    <section className="py-24 sm:py-32">
      <div className="container-lux">
        <SectionHeading eyebrow="Testimonials" title={<>Kind words from our <em className="text-burgundy-700">community</em></>} />
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name + i} delay={i * 0.1}>
              <figure className="card-lux stitched relative flex h-full flex-col p-8">
                <Quote className="size-9 text-gold-300" strokeWidth={1.2} />
                <blockquote className="mt-5 flex-1 font-serif text-xl leading-relaxed text-charcoal-700 italic">“{t.quote}”</blockquote>
                <figcaption className="mt-8 flex items-center gap-4 border-t border-ivory-300 pt-6">
                  <span className="grid size-11 place-items-center rounded-full bg-burgundy-700 font-serif text-lg text-gold-200">{initials(t.name)}</span>
                  <span>
                    <span className="block font-medium text-charcoal-900">{t.name}</span>
                    {t.role && <span className="block text-xs text-charcoal-500">{t.role}</span>}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
