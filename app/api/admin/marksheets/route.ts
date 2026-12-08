import { ok, readJson, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { marksheetSchema } from "@/lib/validations/marksheet";
import { createMarksheet, listMarksheets } from "@/services/marksheet.service";
import { parseListParams } from "@/services/pagination";

export const GET = withErrors(async (req: Request) => {
  await requireAdmin();
  return ok(await listMarksheets(parseListParams(req.url)));
});

export const POST = withErrors(async (req: Request) => {
  await requireAdmin();
  const input = marksheetSchema.parse(await readJson(req));
  return ok(await createMarksheet(input), 201);
});
