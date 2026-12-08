import { WhatsAppIcon } from "@/components/ui/SocialIcons";
import { whatsappLink } from "@/utils/format";

export function WhatsAppButton({ number }: { number?: string }) {
  if (!number) return null;
  return (
    <a
      href={whatsappLink(number, "Hello! I'd like to know more about your courses and boutique services.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.6)] transition hover:scale-105 no-print"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
