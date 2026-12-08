import { Award, HeartHandshake, Layers, Shirt, Users, BadgeCheck } from "lucide-react";
import { IMAGES } from "@/lib/constants";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";
import { SiteImage } from "../SiteImage";

const POINTS = [
  { Icon: Users, title: "Easy instalments", text: "Pay your fees in simple instalments — cash, UPI or bank transfer." },
  { Icon: Shirt, title: "Studio-first learning", text: "Practise on real garments and live boutique orders." },
  { Icon: Award, title: "Experienced mentors", text: "Learn from designers and master tailors with years of practice." },
  { Icon: BadgeCheck, title: "Verifiable certification", text: "Every certificate and marksheet can be verified online." },
  { Icon: Layers, title: "Complete curriculum", text: "From measurements to collection — nothing skipped." },
  { Icon: HeartHandshake, title: "Career support", text: "Guidance on starting your own boutique or label." },
];

export function WhyChooseUs() {
  return (
    <section className="py-24 sm:py-32">
      <div className="container-lux grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading
            align="left"
            eyebrow="Why choose us"
            title={
              <>
                Craft you can <em className="text-burgundy-700">see</em>, skills you can <em className="text-burgundy-700">earn from</em>
              </>
            }
            description="We teach the way we work in our own boutique: carefully, patiently, and to a standard our clients trust."
          />
          <Reveal delay={0.2} className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-[1.75rem] lg:block">
            <SiteImage src={IMAGES.classGroup} alt="A Stitch and Style batch with their mentors" fill sizes="40vw" className="object-cover" />
          </Reveal>
        </div>
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-7 lg:pt-8">
          {POINTS.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.06}>
              <div className="seam-top pt-6">
                <Icon className="size-7 text-gold-500" strokeWidth={1.4} />
                <h3 className="mt-5 text-2xl">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
