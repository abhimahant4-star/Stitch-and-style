const WORDS = ["Fashion Designing", "Boutique Training", "Stitching Courses", "Pattern Making", "Blouse Designing", "Tailoring Classes", "Kurti Design", "Frock Design"];

export function Marquee() {
  const row = [...WORDS, ...WORDS];
  return (
    <div className="fabric-velvet relative overflow-hidden border-y border-gold-300/30 bg-burgundy-900 py-6" aria-hidden>
      <div className="tape-edge absolute inset-x-0 top-0 h-3 opacity-70" />
      <div className="tape-edge absolute inset-x-0 bottom-0 h-3 rotate-180 opacity-70" />
      <div className="flex w-max animate-marquee gap-10">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-serif text-2xl italic text-ivory-100/90">
            {w} <span className="text-base not-italic text-gold-400">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
