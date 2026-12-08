import { cn } from "@/utils/cn";
import { Reveal } from "./Reveal";
import { StitchLine } from "./motion/StitchLine";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "dark",
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "center" | "left";
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <StitchLine tone={tone} className={cn("mt-3", align === "center" && "justify-center")} />
      <h2 className={cn("mt-3 text-4xl leading-[1.08] sm:text-5xl", tone === "light" ? "text-ivory-50" : "text-charcoal-900")}>{title}</h2>
      {description && (
        <p className={cn("mt-5 text-base leading-relaxed", tone === "light" ? "text-ivory-200/80" : "text-charcoal-500")}>{description}</p>
      )}
    </Reveal>
  );
}
