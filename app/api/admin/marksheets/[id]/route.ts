import { ApiError, assertObjectId, ok, readJson, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { marksheetSchema } from "@/lib/validations/marksheet";
import { deleteMarksheet, getMarksheet, updateMarksheet } from "@/services/marksheet.service";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withErrors(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  const sheet = await getMarksheet(id);
  if (!sheet) throw new ApiError(404, "Marksheet not found");
  return ok(sheet);
});

export const PUT = withErrors(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  const input = marksheetSchema.parse(await readJson(req));
  return ok(await updateMarksheet(id, input));
});

export const DELETE = withErrors(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  await deleteMarksheet(id);
  return ok({ deleted: true });
});
