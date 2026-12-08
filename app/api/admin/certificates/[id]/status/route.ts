import { assertObjectId, ok, readJson, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { certificateStatusSchema } from "@/lib/validations/certificate";
import { setCertificateStatus } from "@/services/certificate.service";

type Ctx = { params: Promise<{ id: string }> };

/** Revoke or restore a certificate. */
export const PATCH = withErrors(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  const { status, reason } = certificateStatusSchema.parse(await readJson(req));
  return ok(await setCertificateStatus(id, status, reason));
});
