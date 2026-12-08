import { ApiError, withErrors } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { certificateIdSchema } from "@/lib/validations/certificate";
import { getCertificateByCode } from "@/services/certificate.service";
import { getSettings } from "@/services/settings.service";
import { generateCertificatePdf } from "@/services/pdf/certificate-pdf";
import { pdfResponse } from "@/services/pdf/response";

type Ctx = { params: Promise<{ certificateId: string }> };

/** Public download — only for certificates that are currently valid. */
export const GET = withErrors(async (req: Request, { params }: Ctx) => {
  rateLimit(req, "certificate-pdf", 10, 60 * 1000);
  const certificateId = certificateIdSchema.parse((await params).certificateId);
  const cert = await getCertificateByCode(certificateId);
  if (!cert) throw new ApiError(404, "Certificate not found");
  if (cert.status !== "Valid") throw new ApiError(403, "This certificate has been revoked and cannot be downloaded");
  const bytes = await generateCertificatePdf(cert, await getSettings());
  return pdfResponse(bytes, `certificate-${cert.certificateId}.pdf`);
});
