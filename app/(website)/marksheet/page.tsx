import type { Metadata } from "next";
import { getPublicSettings } from "@/services/settings.service";
import { IMAGES } from "@/lib/constants";
import { PageHero } from "@/components/website/PageHero";
import { MarksheetVerifier } from "@/components/website/MarksheetVerifier";

export const metadata: Metadata = {
  title: "Marksheet Verification",
  description: "View, print and download your official marksheet using your Marksheet ID or Roll Number.",
};

export default async function MarksheetPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const [s, sp] = await Promise.all([getPublicSettings(), searchParams]);
  const initialQuery = typeof sp.q === "string" ? sp.q.slice(0, 40) : undefined;
  return (
    <>
      <PageHero
        eyebrow="Examination results"
        title="Marksheet verification"
        description="Students and institutions can view, print and download official marksheets issued by the academy."
        image={IMAGES.classGroup}
      />
      <section className="py-16 sm:py-24">
        <div className="container-lux">
          <MarksheetVerifier
            initialQuery={initialQuery}
            settings={{ academyName: s.academyName, tagline: s.tagline, address: s.address, phone: s.phone, email: s.email }}
          />
        </div>
      </section>
    </>
  );
}
