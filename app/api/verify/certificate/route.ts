import { ApiError, ok, withErrors } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { certificateIdSchema } from "@/lib/validations/certificate";
import { getCertificateByCode, toPublicCertificate } from "@/services/certificate.service";

/** Public: verify a certificate by its Certificate ID. Exposes only approved fields. */
export const GET = withErrors(async (req: Request) => {
  rateLimit(req, "verify-certificate", 30, 60 * 1000);
  const id = certificateIdSchema.parse(new URL(req.url).searchParams.get("id") ?? "");
  const cert = await getCertificateByCode(id);
  if (!cert) throw new ApiError(404, "Certificate not found");
  return ok(toPublicCertificate(cert));
});
