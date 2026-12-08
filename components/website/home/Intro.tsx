import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { IMAGES } from "@/lib/constants";
import type { SiteSettings } from "@/types";
import { Reveal } from "../Reveal";
import { SiteImage } from "../SiteImage";
import { RevealImage } from "../motion/RevealImage";

export function Intro({ settings }: { settings: SiteSettings }) {
  return (
    <section className="py-24 sm:py-32">
      <div className="container-lux grid items-center gap-16 lg:grid-cols-2">
        <Reveal className="relative">
          <RevealImage className="aspect-[4/5] w-[82%] rounded-[2rem]">
            <SiteImage src={settings.about.image || IMAGES.studioTraining} alt="Students training in our studio" fill sizes="(min-width:1024px) 40vw, 80vw" className="object-cover" />
          </RevealImage>
          <div className="absolute -bottom-10 right-0 w-[46%] rounded-[1.5rem] border-[6px] border-ivory-100 shadow-2xl">
            <RevealImage className="aspect-[3/4] rounded-[1.1rem]" delay={0.25}>
            <SiteImage src={IMAGES.studentsEthnicWear} alt="Students in outfits made at Stitch and Style" fill sizes="(min-width:1024px) 22vw, 45vw" className="object-cover" />
          </RevealImage>
          </div>
          <div className="absolute left-[64%] top-8 hidden rounded-full bg-gold-400 px-5 py-5 text-center text-burgundy-950 shadow-xl sm:block">
            <p className="font-serif text-3xl leading-none">{settings.stats[1]?.value ?? "12+"}</p>
            <p className="mt-1 text-[0.6rem] uppercase tracking-widest">{settings.stats[1]?.label ?? "Years"}</p>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <p className="eyebrow">Welcome to</p>
          <h2 className="mt-4 text-4xl leading-[1.08] sm:text-5xl">
            {settings.academyName.replace(" and Boutique", "")}
            <span className="block italic text-burgundy-700">and Boutique</span>
          </h2>
          <div className="gold-rule mt-7" />
          <p className="mt-7 text-lg leading-relaxed text-charcoal-700">{settings.about.intro}</p>
          <p className="mt-5 leading-relaxed text-charcoal-500">{settings.about.boutique}</p>
          <Link href="/about" className="group mt-9 inline-flex items-center gap-2 border-b border-burgundy-700 pb-1 text-sm font-medium tracking-wide text-burgundy-800">
            Discover our story <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
