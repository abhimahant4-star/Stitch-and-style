import type { Metadata } from "next";
import { BadgeCheck, Compass, Eye, Gem, Lightbulb, Scissors, Target } from "lucide-react";
import { getPublicSettings } from "@/services/settings.service";
import { IMAGES, MASTER_CLASSES } from "@/lib/constants";
import { PageHero } from "@/components/website/PageHero";
import { Reveal } from "@/components/website/Reveal";
import { SectionHeading } from "@/components/website/SectionHeading";
import { SiteImage } from "@/components/website/SiteImage";
import { WhyChooseUs } from "@/components/website/home/WhyChooseUs";
import { Gallery } from "@/components/website/home/Gallery";
import { CallToAction } from "@/components/website/home/CallToAction";

export const metadata: Metadata = {
  title: "About Us",
  description: "Our story, mission, vision and teaching approach at Stitch and Style Academy and Boutique.",
};


export default async function AboutPage() {
  const s = await getPublicSettings();
  return (
    <>
      <PageHero eyebrow="About the academy" title="Rooted in craft. Dedicated to our students." description={s.tagline} image={IMAGES.annualFunction} />

      <section className="py-24 sm:py-32">
        <div className="container-lux grid items-center gap-16 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">About the academy</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">
              Where fashion is <em className="text-burgundy-700">taught</em> the way it is <em className="text-burgundy-700">made</em>
            </h2>
            <div className="gold-rule mt-7" />
            <p className="mt-7 text-lg leading-relaxed text-charcoal-700">{s.about.intro}</p>
          </Reveal>
          <Reveal delay={0.15} className="relative aspect-[5/4] overflow-hidden rounded-[2rem]">
            <SiteImage src={s.about.image || IMAGES.studioTraining} alt="Students training in our studio" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </Reveal>
        </div>
      </section>

      <section className="bg-ivory-200/60 py-24 sm:py-32">
        <div className="container-lux grid gap-16 lg:grid-cols-12">
          <Reveal className="relative hidden aspect-[3/4] overflow-hidden rounded-[2rem] lg:col-span-5 lg:block">
            <SiteImage src={IMAGES.studentsEthnicWear} alt="Students dressed in outfits from our studio" fill sizes="40vw" className="object-cover" />
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7 lg:pl-6">
            <p className="eyebrow">Our story</p>
            <h2 className="mt-4 text-4xl sm:text-5xl">An institute and a boutique, <em className="text-burgundy-700">under one roof</em></h2>
            <p className="mt-8 whitespace-pre-line text-lg leading-relaxed text-charcoal-700">{s.about.story}</p>
            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              {[
                { Icon: Target, title: "Our mission", text: s.about.mission },
                { Icon: Eye, title: "Our vision", text: s.about.vision },
              ].map(({ Icon, title, text }) => (
                <div key={title} className="card-lux p-7">
                  <Icon className="size-7 text-gold-500" strokeWidth={1.4} />
                  <h3 className="mt-4 text-2xl">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{text}</p>
                </div>
              ))}
            </div>
            {(s.registration || s.gstin || s.isoStandard || s.udyamNumber || s.societyRegNumber) && (
              <div className="card-lux stitched mt-6 flex items-start gap-4 p-7">
                <BadgeCheck className="size-8 shrink-0 text-gold-500" strokeWidth={1.4} />
                <div>
                  <h3 className="text-2xl">Registered &amp; verified</h3>
                  {s.registration && <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{s.registration}</p>}
                  {s.isoStandard && (
                    <p className="mt-1 text-sm text-charcoal-500">
                      <span className="font-medium text-charcoal-700">{s.isoStandard} certified</span> (Quality Management Systems)
                      {s.isoCertificateNumber && <> · Certificate No. <span className="font-medium text-charcoal-700">{s.isoCertificateNumber}</span></>}
                      {s.isoValidUntil && <> · valid until {s.isoValidUntil}</>}
                    </p>
                  )}
                  {s.societyRegNumber && <p className="mt-1 text-sm text-charcoal-500">Society Reg. No.: <span className="font-medium text-charcoal-700">{s.societyRegNumber}</span></p>}
                  {s.udyamNumber && <p className="mt-1 text-sm text-charcoal-500">Udyam (MSME) Reg. No.: <span className="font-medium text-charcoal-700">{s.udyamNumber}</span></p>}
                  {s.gstin && <p className="mt-1 text-sm text-charcoal-500">GSTIN: <span className="font-medium text-charcoal-700">{s.gstin}</span></p>}
                  <p className="mt-1 text-sm text-charcoal-500">Every certificate and marksheet we issue can be verified on this website.</p>
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      <section className="py-24 sm:py-32">
        <div className="container-lux grid gap-16 lg:grid-cols-2">
          <Reveal>
            <Compass className="size-9 text-gold-500" strokeWidth={1.3} />
            <p className="eyebrow mt-6">Our teaching approach</p>
            <h2 className="mt-4 text-4xl sm:text-5xl">Personal mentorship, <em className="text-burgundy-700">studio-first</em></h2>
            <p className="mt-7 text-lg leading-relaxed text-charcoal-700">{s.about.approach}</p>
            <ol className="mt-10 space-y-5">
              {[
                { Icon: Lightbulb, t: "Foundations", d: "Measurements, tools, fabrics and drafting basics." },
                { Icon: Scissors, t: "Construction", d: "Cutting, stitching and finishing real garments." },
                { Icon: Gem, t: "Design & boutique skills", d: "Blouse master class, necklines, sleeves and boutique training." },
              ].map(({ Icon, t, d }, i) => (
                <li key={t} className="flex gap-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold-300 font-serif text-lg text-burgundy-700">{i + 1}</span>
                  <div>
                    <p className="flex items-center gap-2 font-medium text-charcoal-900">
                      <Icon className="size-4 text-gold-500" /> {t}
                    </p>
                    <p className="text-sm text-charcoal-500">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={0.15} className="rounded-[2rem] bg-burgundy-950 p-10 text-ivory-100 sm:p-12">
            <p className="eyebrow text-gold-300">Our expertise</p>
            <h3 className="mt-4 text-3xl text-ivory-50 sm:text-4xl">Disciplines we teach and practise</h3>
            <ul className="mt-8 divide-y divide-ivory-50/10">
              {MASTER_CLASSES.map((e) => (
                <li key={e} className="flex items-center gap-4 py-4 text-ivory-200/90">
                  <span className="text-gold-400">✦</span> {e}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <WhyChooseUs />

      <section className="bg-burgundy-50/60 py-24 sm:py-32">
        <div className="container-lux grid items-center gap-16 lg:grid-cols-2">
          <Reveal className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
            <SiteImage src={IMAGES.storefront} alt="The Stitch and Style boutique in Shubhkhera, Paonta Sahib" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </Reveal>
          <Reveal delay={0.1}>
            <SectionHeading align="left" eyebrow="The boutique" title={<>Bespoke pieces, <em className="text-burgundy-700">finished by hand</em></>} />
            <p className="mt-6 text-lg leading-relaxed text-charcoal-700">{s.about.boutique}</p>
          </Reveal>
        </div>
      </section>

      <Gallery images={s.gallery} limit={8} moreHref="/gallery" />
      <div className="pt-24">
        <CallToAction />
      </div>
    </>
  );
}
