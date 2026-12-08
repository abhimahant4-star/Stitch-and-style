import { ApiError, assertObjectId, ok, readJson, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { certificateSchema } from "@/lib/validations/certificate";
import { deleteCertificate, getCertificate, updateCertificate } from "@/services/certificate.service";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withErrors(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  const cert = await getCertificate(id);
  if (!cert) throw new ApiError(404, "Certificate not found");
  return ok(cert);
});

export const PUT = withErrors(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  const input = certificateSchema.parse(await readJson(req));
  return ok(await updateCertificate(id, input));
});

export const DELETE = withErrors(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  await deleteCertificate(id);
  return ok({ deleted: true });
});
