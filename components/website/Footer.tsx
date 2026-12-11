import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "@/types";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";
import { credentialsLine } from "@/utils/format";

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="fabric-velvet relative overflow-hidden bg-burgundy-950 text-ivory-200 no-print">
      <div aria-hidden className="tape-edge absolute inset-x-0 top-0 h-3 opacity-60" />
      <div className="pointer-events-none absolute -right-40 -top-40 size-[30rem] rounded-full bg-burgundy-800/40 blur-3xl" />
      <div className="container-lux relative grid gap-12 py-20 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo name={settings.academyName} logoUrl={settings.logoUrl} light />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory-200/70">
            {settings.tagline}. A fashion designing academy and bespoke boutique where students learn the craft and clients wear it.
          </p>
          <SocialLinks social={settings.social} className="mt-6" />
        </div>

        <div className="lg:col-span-2">
          <h3 className="eyebrow">Explore</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {[
              ["/", "Home"],
              ["/about", "About Us"],
              ["/courses", "Courses & Fees"],
              ["/gallery", "Gallery"],
              ["/contact", "Contact"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="inline-block py-1 text-ivory-200/75 transition hover:text-gold-300">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="eyebrow">Students</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {[
              ["/certificate", "Verify Certificate"],
              ["/marksheet", "Check Marksheet"],
              ["/contact", "Admissions"],
            ].map(([href, label]) => (
              <li key={label}>
                <Link href={href} className="inline-block py-1 text-ivory-200/75 transition hover:text-gold-300">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-4">
          <h3 className="eyebrow">Visit the studio</h3>
          <ul className="mt-5 space-y-4 text-sm text-ivory-200/75">
            {settings.address && (
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" />
                {settings.address}
              </li>
            )}
            {settings.phone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-400" />
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="inline-block py-1 hover:text-gold-300">
                  {settings.phone}
                </a>
              </li>
            )}
            {settings.altPhone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-400" />
                <a href={`tel:${settings.altPhone.replace(/\s/g, "")}`} className="inline-block py-1 hover:text-gold-300">
                  {settings.altPhone}
                </a>
              </li>
            )}
            {settings.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-400" />
                <a href={`mailto:${settings.email}`} className="inline-block py-1 hover:text-gold-300">
                  {settings.email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory-50/10">
        <div className="container-lux flex flex-col items-center justify-between gap-3 py-6 text-xs text-ivory-200/50 sm:flex-row">
          <div className="text-center sm:text-left">
            <p>
              © {year} {settings.academyName}. All rights reserved.
            </p>
            {settings.registration && <p className="mt-1 text-ivory-200/40">{settings.registration}</p>}
            {credentialsLine(settings) && <p className="mt-1 text-ivory-200/40">{credentialsLine(settings, " · ")}</p>}
          </div>
          <div className="flex flex-col items-center gap-1.5 sm:items-end">
            <p className="font-serif text-sm italic text-gold-300/70">Crafted with needle, thread &amp; intention.</p>
            {/* Opens the admin panel in a new tab so the website stays open */}
            <a href="/admin/login" target="_blank" rel="noopener noreferrer nofollow" className="inline-block py-2 text-ivory-200/40 transition hover:text-gold-300">
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
