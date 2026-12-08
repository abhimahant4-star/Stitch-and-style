import { ok, readJson, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { certificateSchema } from "@/lib/validations/certificate";
import { createCertificate, listCertificates } from "@/services/certificate.service";
import { parseListParams } from "@/services/pagination";

export const GET = withErrors(async (req: Request) => {
  await requireAdmin();
  return ok(await listCertificates(parseListParams(req.url)));
});

export const POST = withErrors(async (req: Request) => {
  await requireAdmin();
  const input = certificateSchema.parse(await readJson(req));
  return ok(await createCertificate(input), 201);
});
