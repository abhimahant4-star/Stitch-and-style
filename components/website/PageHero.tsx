import { SiteImage } from "./SiteImage";

export function PageHero({ eyebrow, title, description, image }: { eyebrow: string; title: string; description?: string; image: string }) {
  return (
    <section className="fabric-velvet relative isolate overflow-hidden bg-burgundy-950 pb-20 pt-40 sm:pb-24 sm:pt-44 no-print">
      <SiteImage src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-burgundy-950/70 via-burgundy-950/60 to-burgundy-950" />
      <div className="container-lux text-center">
        <p className="eyebrow text-gold-300">{eyebrow}</p>
        <h1 className="mx-auto mt-5 max-w-3xl text-5xl leading-[1.05] text-ivory-50 sm:text-6xl">{title}</h1>
        {description && <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ivory-200/80">{description}</p>}
      </div>
    </section>
  );
}
