"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import { PUBLIC_NAV } from "@/lib/constants";
import { cn } from "@/utils/cn";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "./Logo";

export function Navbar({ name, logoUrl, phone }: { name: string; logoUrl?: string; phone?: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overHero = pathname === "/" && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500 no-print",
        overHero ? "bg-transparent py-5" : "border-b border-ivory-300/70 bg-ivory-50/90 py-3 shadow-[0_8px_30px_-20px_rgba(63,19,32,0.35)] backdrop-blur-xl",
      )}
    >
      <nav className="container-lux flex items-center justify-between gap-6" aria-label="Main">
        <Link href="/" aria-label={`${name} — home`}>
          <Logo name={name} logoUrl={logoUrl} light={overHero} />
        </Link>

        <ul className="hidden items-center gap-1 xl:flex">
          {PUBLIC_NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "group relative whitespace-nowrap rounded-full px-3.5 py-2 text-[0.82rem] tracking-wide transition-colors",
                  overHero ? "text-ivory-100 hover:text-white" : "text-charcoal-700 hover:text-burgundy-700",
                  isActive(item.href) && (overHero ? "text-white" : "text-burgundy-700"),
                )}
              >
                {item.label}
                {!isActive(item.href) && (
                  <span className="absolute inset-x-4 -bottom-0.5 h-px origin-left scale-x-0 bg-gold-400/70 transition-transform duration-300 group-hover:scale-x-100" />
                )}
                {isActive(item.href) && (
                  <motion.span layoutId="nav-underline" className="absolute inset-x-4 -bottom-0.5 h-px bg-gold-400" />
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 xl:flex">
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, "")}`} className={cn("hidden items-center gap-2 whitespace-nowrap text-sm 2xl:flex", overHero ? "text-ivory-100" : "text-charcoal-700")}>
              <Phone className="size-4 text-gold-400" /> {phone}
            </a>
          )}
          <ButtonLink href="/contact" size="sm" variant={overHero ? "light" : "primary"}>
            Enquire Now
          </ButtonLink>
        </div>

        <button
          className={cn("grid size-11 place-items-center rounded-full xl:hidden", overHero ? "text-ivory-50" : "text-burgundy-800")}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-ivory-300 bg-ivory-50 xl:hidden"
          >
            <ul className="container-lux flex flex-col py-4">
              {PUBLIC_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between border-b border-ivory-200 py-3.5 font-serif text-xl",
                      isActive(item.href) ? "text-burgundy-700" : "text-charcoal-900",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="pt-5">
                <ButtonLink href="/contact" className="w-full">
                  Enquire Now
                </ButtonLink>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
