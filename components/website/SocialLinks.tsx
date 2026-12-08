import { FacebookIcon, InstagramIcon, PinterestIcon, YoutubeIcon } from "@/components/ui/SocialIcons";
import type { SiteSettings } from "@/types";
import { cn } from "@/utils/cn";

export function SocialLinks({ social, className, tone = "light" }: { social: SiteSettings["social"]; className?: string; tone?: "light" | "dark" }) {
  const items = [
    { href: social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: social.youtube, label: "YouTube", Icon: YoutubeIcon },
    { href: social.pinterest, label: "Pinterest", Icon: PinterestIcon },
  ].filter((i) => i.href);
  if (items.length === 0) return null;
  return (
    <div className={cn("flex gap-2", className)}>
      {items.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className={cn(
            "grid size-10 place-items-center rounded-full border transition",
            tone === "light"
              ? "border-ivory-50/15 text-ivory-200 hover:border-gold-400 hover:text-gold-300"
              : "border-burgundy-200 text-burgundy-700 hover:bg-burgundy-700 hover:text-ivory-50",
          )}
        >
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}
