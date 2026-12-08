import { Navbar } from "@/components/website/Navbar";
import { Footer } from "@/components/website/Footer";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";
import { getPublicSettings } from "@/services/settings.service";
import { CustomCursor } from "@/components/website/motion/CustomCursor";
import { ScrollProgress } from "@/components/website/motion/ScrollProgress";
import { AmbientBackground } from "@/components/website/motion/AmbientBackground";

// Content is managed from the admin dashboard, so always render with fresh data.
export const dynamic = "force-dynamic";

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getPublicSettings();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-burgundy-700 focus:px-4 focus:py-2 focus:text-ivory-50">
        Skip to content
      </a>
      <AmbientBackground />
      <ScrollProgress />
      <Navbar name={settings.academyName} logoUrl={settings.logoUrl} phone={settings.phone} />
      <main id="main" data-site>{children}</main>
      <Footer settings={settings} />
      <WhatsAppButton number={settings.whatsapp} />
      <CustomCursor />
    </>
  );
}
