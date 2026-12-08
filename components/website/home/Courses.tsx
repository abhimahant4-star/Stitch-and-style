import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import { IMAGES } from "@/lib/constants";
import type { SiteSettings } from "@/types";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";
import { SiteImage } from "../SiteImage";
import { ButtonLink } from "@/components/ui/Button";

export function Courses({ courses }: { courses: SiteSettings["courses"] }) {
  if (courses.length === 0) return null;
  return (
    <section id="courses" className="scroll-mt-24 bg-ivory-200/60 py-24 sm:py-32">
      <div className="container-lux">
        <SectionHeading
          eyebrow="Our courses"
          title={
            <>
              Programmes for every <em className="text-burgundy-700">stage</em> of your journey
            </>
          }
          description="Whether you are threading a needle for the first time or preparing to launch your own label, there is a course designed for you."
        />
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <article className="group stitched stitched-hover fabric-cotton flex h-full flex-col overflow-hidden rounded-2xl bg-ivory-50 shadow-[0_20px_50px_-30px_rgba(63,19,32,0.4)] transition duration-500 hover:-translate-y-1.5">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <SiteImage src={c.image || IMAGES.sewingClass} alt={c.title} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950/70 via-transparent to-transparent" />
                  {c.level && (
                    <span className="absolute left-4 top-4 rounded-full bg-ivory-50/90 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.18em] text-burgundy-800 backdrop-blur">
                      {c.level}
                    </span>
                  )}
                  {c.duration && (
                    <span className="absolute bottom-4 left-4 flex items-center gap-1.5 text-xs text-ivory-100">
                      <Clock className="size-3.5 text-gold-300" /> {c.duration}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-2xl leading-tight">{c.title}</h3>
                  {c.description && <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal-500">{c.description}</p>}
                  {c.fee && (
                    <p className="seam-top mt-5 flex items-baseline justify-between pt-4">
                      <span className="text-[0.7rem] uppercase tracking-[0.2em] text-charcoal-500">Total fees</span>
                      <span className="font-serif text-2xl text-burgundy-800">{c.fee}</span>
                    </p>
                  )}
                  <Link
                    href={`/courses#course-${i + 1}`}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-burgundy-700 transition group-hover:gap-3"
                  >
                    Fees & instalment plan <ArrowRight className="size-4" />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-12 text-center">
          <ButtonLink href="/courses" variant="outline" icon={<ArrowRight className="size-4" />}>
            View all courses & fee structure
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
