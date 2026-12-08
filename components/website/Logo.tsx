import { cn } from "@/utils/cn";
import { SiteImage } from "./SiteImage";

export function Logo({ name, logoUrl, light, className }: { name: string; logoUrl?: string; light?: boolean; className?: string }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      {logoUrl ? (
        <span className="relative size-11 overflow-hidden rounded-full">
          <SiteImage src={logoUrl} alt={`${name} logo`} fill sizes="44px" className="object-cover" />
        </span>
      ) : (
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-full border font-serif text-lg font-semibold italic",
            light ? "border-gold-300/60 text-gold-200" : "border-burgundy-700/25 bg-burgundy-700 text-gold-200",
          )}
          aria-hidden
        >
          S&amp;S
        </span>
      )}
      <span className="flex flex-col leading-none">
        <span className={cn("font-serif text-[1.35rem] font-semibold tracking-tight", light ? "text-ivory-50" : "text-burgundy-800")}>
          Stitch &amp; Style
        </span>
        <span className={cn("mt-1 text-[0.58rem] uppercase tracking-[0.32em]", light ? "text-gold-200/90" : "text-gold-500")}>
          Academy · Boutique
        </span>
      </span>
    </span>
  );
}
