import type { Metadata } from "next";
import { ArrowRight, CalendarClock, Check, IndianRupee, Info, Scissors } from "lucide-react";
import { getPublicSettings } from "@/services/settings.service";
import { IMAGES, MASTER_CLASSES } from "@/lib/constants";
import { PageHero } from "@/components/website/PageHero";
import { Reveal } from "@/components/website/Reveal";
import { SectionHeading } from "@/components/website/SectionHeading";
import { SiteImage } from "@/components/website/SiteImage";
import { RevealImage } from "@/components/website/motion/RevealImage";
import { CallToAction } from "@/components/website/home/CallToAction";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";
import { whatsappLink } from "@/utils/format";
import { cn } from "@/utils/cn";

export const metadata: Metadata = {
  title: "Courses & Fees",
  description:
    "Sewing, tailoring, fashion design and boutique management courses at Stitch and Style, Paonta Sahib — durations, total fees and easy instalment plans.",
};

const lines = (text?: string) => (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
const enquireHref = (title: string) => `/contact?subject=${encodeURIComponent(`Admission enquiry: ${title}`)}`;

export default async function CoursesPage() {
  const s = await getPublicSettings();
  const notes = lines(s.feeNotes);

  return (
    <>
      <PageHero
        eyebrow="Courses & fees"
        title="Courses for every stage of your journey"
        description="From your first stitch to a professional diploma — certified courses with hands-on training and easy instalments."
        image={IMAGES.classGroup}
      />

      {/* Course details */}
      <section className="py-20 sm:py-28">
        <div className="container-lux space-y-20 sm:space-y-28">
          {s.courses.length === 0 && <p className="text-center text-charcoal-500">Course details will be published soon. Please contact us for admissions.</p>}
          {s.courses.map((c, i) => {
            const plan = lines(c.feePlan);
            const flip = i % 2 === 1;
            return (
              <article key={c.title} id={`course-${i + 1}`} className="grid scroll-mt-28 items-center gap-10 lg:grid-cols-12 lg:gap-16">
                <div className={cn("lg:col-span-5", flip && "lg:order-2")}>
                  <div className="relative">
                    <RevealImage className="aspect-[4/5] rounded-[2rem] shadow-[0_30px_60px_-35px_rgba(63,19,32,0.55)]">
                      <SiteImage src={c.image || IMAGES.sewingClass} alt={c.title} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
                    </RevealImage>
                    <span className="absolute -top-4 left-6 grid size-16 place-items-center rounded-full bg-burgundy-800 font-serif text-2xl text-gold-200 shadow-lg ring-4 ring-ivory-100">
                      0{i + 1}
                    </span>
                  </div>
                </div>

                <Reveal className={cn("lg:col-span-7", flip && "lg:order-1")}>
                  {c.level && <p className="eyebrow">{c.level}</p>}
                  <h2 className="mt-3 text-4xl leading-tight sm:text-5xl">{c.title}</h2>
                  {c.description && <p className="mt-5 max-w-xl text-base leading-relaxed text-charcoal-500">{c.description}</p>}

                  <dl className="mt-8 grid max-w-xl grid-cols-2 gap-4">
                    {c.duration && (
                      <div className="card-lux stitched p-5">
                        <dt className="flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-charcoal-500">
                          <CalendarClock className="size-4 text-gold-500" /> Duration
                        </dt>
                        <dd className="mt-2 font-serif text-3xl text-burgundy-800">{c.duration}</dd>
                      </div>
                    )}
                    {c.fee && (
                      <div className="card-lux stitched p-5">
                        <dt className="flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-charcoal-500">
                          <IndianRupee className="size-4 text-gold-500" /> Total fees
                        </dt>
                        <dd className="mt-2 font-serif text-3xl text-burgundy-800">{c.fee}</dd>
                      </div>
                    )}
                  </dl>

                  {plan.length > 0 && (
                    <div className="mt-6 max-w-xl">
                      <h3 className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-gold-600">Instalment plan · easy payments</h3>
                      <ul className="mt-3 space-y-2">
                        {plan.map((p) => (
                          <li key={p} className="flex items-start gap-3 text-sm text-charcoal-700">
                            <Check className="mt-0.5 size-4 shrink-0 text-gold-500" /> {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-8 flex flex-wrap gap-3">
                    <ButtonLink href={enquireHref(c.title)} icon={<ArrowRight className="size-4" />}>
                      Enquire about admission
                    </ButtonLink>
                    {s.whatsapp && (
                      <a
                        href={whatsappLink(s.whatsapp, `Hello! I'd like to know more about the ${c.title} course.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center gap-2 rounded-full border border-burgundy-200 px-5 text-sm font-medium text-burgundy-800 transition hover:border-burgundy-700 hover:bg-burgundy-50"
                      >
                        <WhatsAppIcon className="size-4" /> Ask on WhatsApp
                      </a>
                    )}
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>
      </section>

      {/* Fee structure at a glance */}
      {s.courses.length > 0 && (
        <section className="bg-ivory-200/60 py-20 sm:py-28">
          <div className="container-lux">
            <SectionHeading eyebrow="Admissions open" title={<>Course fee <em className="text-burgundy-700">structure</em></>} description="All courses include practical training in our studio and a verifiable certificate on completion." />
            <Reveal className="card-lux stitched mx-auto mt-12 max-w-5xl overflow-hidden p-2 sm:p-3">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-burgundy-800 text-ivory-50">
                      <th className="rounded-tl-xl px-5 py-4 font-medium">Course</th>
                      <th className="px-5 py-4 font-medium">Duration</th>
                      <th className="px-5 py-4 font-medium">Total fees</th>
                      <th className="rounded-tr-xl px-5 py-4 font-medium">Instalment plan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.courses.map((c, i) => (
                      <tr key={c.title} className="border-b border-dashed border-gold-300/50 last:border-0">
                        <td className="px-5 py-4">
                          <a href={`#course-${i + 1}`} className="font-serif text-lg text-charcoal-900 hover:text-burgundy-700">
                            {c.title}
                          </a>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-charcoal-700">{c.duration || "—"}</td>
                        <td className="whitespace-nowrap px-5 py-4 font-serif text-xl text-burgundy-800">{c.fee || "—"}</td>
                        <td className="px-5 py-4 text-charcoal-500">
                          {lines(c.feePlan).map((p) => (
                            <span key={p} className="block">{p}</span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>

            {notes.length > 0 && (
              <Reveal delay={0.1} className="mx-auto mt-8 max-w-5xl rounded-2xl border border-dashed border-gold-400/60 bg-gold-50/60 p-6">
                <h3 className="flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.25em] text-gold-700">
                  <Info className="size-4" /> Special notes / terms
                </h3>
                <ul className="mt-4 grid gap-2 text-sm text-charcoal-700 sm:grid-cols-2">
                  {notes.map((n) => (
                    <li key={n} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-gold-500" /> {n}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* Skills */}
      <section className="py-20 sm:py-28">
        <div className="container-lux">
          <SectionHeading eyebrow="What you will master" title={<>Skills taught in our <em className="text-burgundy-700">studio</em></>} />
          <div className="mx-auto mt-12 flex max-w-4xl flex-wrap justify-center gap-3">
            {MASTER_CLASSES.map((m, i) => (
              <Reveal key={m} delay={i * 0.05}>
                <span className="fabric-cotton stitched inline-flex items-center gap-2 rounded-full bg-ivory-50 px-6 py-3.5 text-sm text-charcoal-700 shadow-[0_10px_30px_-20px_rgba(63,19,32,0.4)]">
                  <Scissors className="size-4 text-gold-500" /> {m}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
