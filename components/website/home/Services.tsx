import { GraduationCap, PenTool, Ruler, Scissors, Shirt, ShoppingBag } from "lucide-react";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";

const SERVICES = [
  { Icon: GraduationCap, title: "Fashion Designing Courses", text: "Certificate, diploma and advanced diploma programmes — from basics to professional fashion design." },
  { Icon: ShoppingBag, title: "Boutique Training", text: "Learn how a boutique runs: client measurements, orders, pricing, fabric sourcing and finishing." },
  { Icon: Scissors, title: "Stitching Courses", text: "Suits, kurtis, frocks and bottoms — stitched step by step on real machines in our studio." },
  { Icon: PenTool, title: "Pattern Making", text: "Draft accurate patterns from measurements, then cut and adjust them for a perfect fit." },
  { Icon: Shirt, title: "Blouse Designing", text: "Our blouse master class covers necklines, sleeves and designer finishing in detail." },
  { Icon: Ruler, title: "Tailoring Classes", text: "Precise measuring, cutting, fitting and alterations — the core skills of every good tailor." },
];

export function Services() {
  return (
    <section id="services" className="fabric-velvet relative overflow-hidden bg-burgundy-950 py-24 sm:py-32">
      <div className="pointer-events-none absolute -left-32 top-10 size-96 rounded-full bg-burgundy-700/30 blur-3xl" />
      <div className="container-lux relative">
        <SectionHeading
          eyebrow="What we do"
          title={
            <>
              An academy and an atelier, <em className="text-gold-300">under one roof</em>
            </>
          }
          description="Training in every part of the craft — and a working boutique that stitches custom outfits for clients."
          tone="light"
        />
        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {SERVICES.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08} className="lg:col-span-2">
              <article className="group stitched stitched-hover h-full rounded-2xl border border-ivory-50/10 bg-ivory-50/[0.03] p-8 transition duration-500 hover:-translate-y-1 hover:border-gold-400/40 hover:bg-ivory-50/[0.06]">
                <div className="flex items-center justify-between">
                  <span className="grid size-14 place-items-center rounded-full border border-gold-400/40 text-gold-300 transition group-hover:bg-gold-400 group-hover:text-burgundy-950">
                    <Icon className="size-6" strokeWidth={1.5} />
                  </span>
                  <span className="font-serif text-4xl text-ivory-50/10">0{i + 1}</span>
                </div>
                <h3 className="mt-7 text-2xl text-ivory-50">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory-200/70">{text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
