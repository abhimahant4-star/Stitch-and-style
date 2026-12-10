import "server-only";
import type { CertificateDTO, SiteSettings } from "@/types";
import { getCertificateStudentPhoto } from "@/services/certificate.service";
import { siteUrl } from "./shared";
import { generateSignatureCertificatePdf } from "./certificate-signature";

export function certificateVerifyUrl(certificateId: string) {
  return `${siteUrl()}/certificate?id=${encodeURIComponent(certificateId)}`;
}

/**
 * Generates the A4 landscape certificate (the "Signature" design — the only template), with the
 * student's photo from their record when one is saved. Revoked certificates get a REVOKED watermark.
 */
export async function generateCertificatePdf(cert: CertificateDTO, settings: SiteSettings): Promise<Uint8Array> {
  const photoUrl = await getCertificateStudentPhoto(String(cert.student)).catch(() => undefined);
  return generateSignatureCertificatePdf(cert, settings, certificateVerifyUrl(cert.certificateId), photoUrl);
}
