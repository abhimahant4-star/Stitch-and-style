import { assertObjectId, ok, readJson, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { enquiryUpdateSchema } from "@/lib/validations/enquiry";
import { deleteEnquiry, updateEnquiry } from "@/services/enquiry.service";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = withErrors(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  const data = enquiryUpdateSchema.parse(await readJson(req));
  return ok(await updateEnquiry(id, data));
});

export const DELETE = withErrors(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  await deleteEnquiry(id);
  return ok({ deleted: true });
});
