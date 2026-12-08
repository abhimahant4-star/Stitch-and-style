import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";
import type { SiteSettings } from "@/types";
import { whatsappLink } from "@/utils/format";
import { Reveal } from "./Reveal";

export function ContactCards({ settings }: { settings: SiteSettings }) {
  const cards = [
    settings.phone && { Icon: Phone, label: "Call us", value: settings.phone, href: `tel:${settings.phone.replace(/\s/g, "")}` },
    settings.altPhone && { Icon: Phone, label: "Call us (alternate)", value: settings.altPhone, href: `tel:${settings.altPhone.replace(/\s/g, "")}` },
    settings.whatsapp && { Icon: WhatsAppIcon, label: "WhatsApp", value: settings.whatsapp, href: whatsappLink(settings.whatsapp), external: true },
    settings.email && { Icon: Mail, label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    settings.address && { Icon: MapPin, label: "Visit", value: settings.address, wide: true },
  ].filter(Boolean) as { Icon: React.ComponentType<{ className?: string }>; label: string; value: string; href?: string; external?: boolean; wide?: boolean }[];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cards.map(({ Icon, label, value, href, external, wide }, i) => {
        const inner = (
          <>
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-burgundy-50 text-burgundy-700 transition group-hover:bg-burgundy-700 group-hover:text-ivory-50">
              <Icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[0.7rem] uppercase tracking-[0.2em] text-gold-500">{label}</span>
              <span className="mt-1 block break-words text-sm text-charcoal-900">{value}</span>
            </span>
          </>
        );
        return (
          <Reveal key={label} delay={i * 0.06} className={wide && cards.length % 2 === 1 ? "sm:col-span-2" : undefined}>
            {href ? (
              <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className="card-lux group flex h-full items-start gap-4 p-5 transition hover:border-burgundy-200">
                {inner}
              </a>
            ) : (
              <div className="card-lux group flex h-full items-start gap-4 p-5">{inner}</div>
            )}
          </Reveal>
        );
      })}
    </div>
  );
}

export function BusinessHours({ hours }: { hours: SiteSettings["businessHours"] }) {
  if (hours.length === 0) return null;
  return (
    <div className="card-lux p-6">
      <h3 className="flex items-center gap-2 font-serif text-2xl">
        <Clock className="size-5 text-gold-500" /> Business hours
      </h3>
      <dl className="mt-4 divide-y divide-ivory-300 text-sm">
        {hours.map((h) => (
          <div key={h.day} className="flex justify-between gap-4 py-2.5">
            <dt className="text-charcoal-500">{h.day}</dt>
            <dd className="text-right font-medium text-charcoal-900">{h.hours}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
