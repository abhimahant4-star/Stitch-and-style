import { BRAND_LOGO } from "@/lib/constants";
import { cn } from "@/utils/cn";
import { SiteImage } from "./SiteImage";

/**
 * The academy logo (the "Stitch & Style" artwork) plus a small "Academy · Boutique" line.
 * Uses the logo uploaded in Website Settings when there is one, otherwise the bundled brand logo.
 */
export function Logo({ name, logoUrl, light, className }: { name: string; logoUrl?: string; light?: boolean; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="relative block h-14 w-[4.8rem] shrink-0 sm:h-16 sm:w-[5.5rem]">
        <SiteImage
          src={logoUrl || BRAND_LOGO}
          alt={`${name} logo`}
          fill
          sizes="80px"
          priority
          className={cn("object-contain", light && "drop-shadow-[0_0_10px_rgba(255,236,210,0.28)]")}
        />
      </span>
      <span className="flex flex-col border-l border-current/15 pl-2.5 leading-none">
        <span className={cn("text-[0.6rem] font-medium uppercase tracking-[0.3em]", light ? "text-gold-200/90" : "text-gold-600")}>Academy</span>
        <span className={cn("mt-1.5 font-serif text-[0.95rem] italic", light ? "text-ivory-50" : "text-burgundy-800")}>&amp; Boutique</span>
      </span>
    </span>
  );
}
