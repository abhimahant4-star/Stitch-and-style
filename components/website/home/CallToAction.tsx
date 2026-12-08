import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { IMAGES } from "@/lib/constants";
import { Reveal } from "../Reveal";
import { SiteImage } from "../SiteImage";

export function CallToAction() {
  return (
    <section className="px-4 pb-24 sm:px-8">
      <Reveal className="relative isolate mx-auto max-w-7xl overflow-hidden fabric-velvet rounded-[2rem] bg-burgundy-800 px-6 py-20 text-center sm:px-16">
        <span aria-hidden className="pointer-events-none absolute inset-3 rounded-[1.6rem] border-[1.5px] border-dashed border-gold-300/35 sm:inset-4" />
        <SiteImage src={IMAGES.annualFunction} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-20 mix-blend-luminosity" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-burgundy-800/90 to-burgundy-950/90" />
        <p className="eyebrow text-gold-300">Admissions open</p>
        <h2 className="mx-auto mt-5 max-w-3xl text-4xl leading-tight text-ivory-50 sm:text-6xl">
          Your first stitch toward a <em className="text-gold-300">career in fashion</em>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-ivory-200/80">
          Visit our studio, meet our mentors and find the course that fits you — or book a consultation for your next custom outfit.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/contact" size="lg" variant="gold" icon={<ArrowRight className="size-4" />}>
            Book a visit
          </ButtonLink>
          <ButtonLink href="/courses" size="lg" variant="light">
            View courses
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
