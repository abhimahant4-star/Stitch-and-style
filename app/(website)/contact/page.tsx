import type { Metadata } from "next";
import { getPublicSettings } from "@/services/settings.service";
import { IMAGES } from "@/lib/constants";
import { PageHero } from "@/components/website/PageHero";
import { ContactForm } from "@/components/website/ContactForm";
import { BusinessHours, ContactCards } from "@/components/website/ContactInfo";
import { SocialLinks } from "@/components/website/SocialLinks";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch for admissions, custom stitching and boutique appointments.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ subject?: string | string[] }> }) {
  const [s, sp] = await Promise.all([getPublicSettings(), searchParams]);
  const subject = typeof sp.subject === "string" ? sp.subject.slice(0, 150) : "";
  const mapSrc = s.mapEmbedUrl || (s.address ? `https://www.google.com/maps?q=${encodeURIComponent(s.address)}&output=embed` : "");

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let's create something beautiful together"
        description="Admissions, custom outfits, alterations or a studio visit — we're here to help."
        image={IMAGES.storefront}
      />
      <section className="py-20 sm:py-28">
        <div className="container-lux grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactForm defaultSubject={subject} />
          </div>
          <aside className="space-y-5 lg:col-span-5">
            <ContactCards settings={s} />
            <BusinessHours hours={s.businessHours} />
            {Object.values(s.social).some(Boolean) && (
              <div className="card-lux p-6">
                <h3 className="font-serif text-2xl">Follow our work</h3>
                <SocialLinks social={s.social} tone="dark" className="mt-4" />
              </div>
            )}
          </aside>
        </div>
      </section>
      {mapSrc && (
        <section className="pb-24">
          <div className="container-lux">
            <div className="overflow-hidden rounded-[2rem] border border-ivory-300 shadow-[0_30px_60px_-40px_rgba(63,19,32,0.5)]">
              <iframe
                title="Academy location on Google Maps"
                src={mapSrc}
                className="h-[420px] w-full grayscale-[30%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
