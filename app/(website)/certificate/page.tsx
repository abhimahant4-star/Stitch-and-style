import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { getPublicSettings } from "@/services/settings.service";
import { IMAGES } from "@/lib/constants";
import { PageHero } from "@/components/website/PageHero";
import { CertificateVerifier } from "@/components/website/CertificateVerifier";

export const metadata: Metadata = {
  title: "Verify Certificate",
  description: "Verify the authenticity of a certificate issued by Stitch and Style Academy and Boutique.",
};

export default async function CertificatePage({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const [s, sp] = await Promise.all([getPublicSettings(), searchParams]);
  const initialId = typeof sp.id === "string" ? sp.id.slice(0, 40) : undefined;
  return (
    <>
      <PageHero
        eyebrow="Certificate verification"
        title="Verify a student certificate"
        description="Employers, institutions and students can instantly confirm that a certificate was genuinely issued by our academy."
        image={IMAGES.certificateCeremony}
      />
      <section className="py-16 sm:py-24">
        <div className="container-lux">
          <CertificateVerifier initialId={initialId} academyName={s.academyName} tagline={s.tagline} credentials={{ isoStandard: s.isoStandard, isoCertificateNumber: s.isoCertificateNumber, isoValidUntil: s.isoValidUntil, societyRegNumber: s.societyRegNumber, udyamNumber: s.udyamNumber, gstin: s.gstin, registration: s.registration, certificateSignatory: s.certificateSignatory }} />
          <p className="mx-auto mt-16 flex max-w-xl items-start justify-center gap-2 text-center text-xs text-charcoal-500">
            <ShieldCheck className="size-4 shrink-0 text-gold-500" />
            Only publicly approved certificate information is shown. Personal contact details are never displayed.
          </p>
        </div>
      </section>
    </>
  );
}
