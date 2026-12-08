import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "gold" | "outline" | "ghost" | "danger" | "light";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed select-none whitespace-nowrap";
const variants: Record<Variant, string> = {
  primary: "bg-burgundy-700 text-ivory-50 hover:bg-burgundy-800 shadow-[0_10px_30px_-12px_rgba(107,31,54,0.6)] hover:shadow-[0_14px_34px_-12px_rgba(107,31,54,0.7)]",
  gold: "bg-gold-400 text-burgundy-950 hover:bg-gold-300",
  outline: "border border-burgundy-700/30 text-burgundy-800 hover:border-burgundy-700 hover:bg-burgundy-700 hover:text-ivory-50",
  ghost: "text-charcoal-700 hover:bg-burgundy-50 hover:text-burgundy-800",
  danger: "bg-red-700 text-white hover:bg-red-800",
  light: "border border-ivory-50/40 text-ivory-50 hover:bg-ivory-50 hover:text-burgundy-900 backdrop-blur-sm",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-13 px-8 text-[0.95rem]",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size; loading?: boolean; icon?: ReactNode };

export function Button({ variant = "primary", size = "md", loading, icon, className, children, disabled, ...props }: ButtonProps) {
  return (
    <button className={buttonClasses(variant, size, className)} disabled={disabled || loading} {...props}>
      {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}

type LinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size; icon?: ReactNode };

export function ButtonLink({ variant = "primary", size = "md", icon, className, children, ...props }: LinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...props}>
      {children}
      {icon}
    </Link>
  );
}
