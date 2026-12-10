import type { PublicCertificate, SiteSettings } from "@/types";
import { SignaturePreview } from "./SignaturePreview";

/** Public registration details printed on the certificate. */
export type CertCredentials = Pick<SiteSettings, "isoStandard" | "isoCertificateNumber" | "isoValidUntil" | "societyRegNumber" | "udyamNumber" | "gstin" | "registration" | "certificateSignatory">;

/** Visual preview of the certificate (the downloadable PDF uses the same "Signature" layout). */
export function CertificatePreview({ cert, academyName, credentials = {} }: { cert: PublicCertificate; academyName: string; tagline?: string; credentials?: CertCredentials }) {
  return <SignaturePreview cert={cert} academyName={academyName} creds={credentials} />;
}
