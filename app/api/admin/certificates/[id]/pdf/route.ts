import { ApiError, assertObjectId, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getCertificate } from "@/services/certificate.service";
import { getSettings } from "@/services/settings.service";
import { generateCertificatePdf } from "@/services/pdf/certificate-pdf";
import { pdfResponse } from "@/services/pdf/response";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withErrors(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  const cert = await getCertificate(id);
  if (!cert) throw new ApiError(404, "Certificate not found");
  const bytes = await generateCertificatePdf(cert, await getSettings());
  return pdfResponse(bytes, `certificate-${cert.certificateId}.pdf`, new URL(req.url).searchParams.has("inline"));
});
