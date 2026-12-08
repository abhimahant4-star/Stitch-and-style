import { ApiError, assertObjectId, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getMarksheet } from "@/services/marksheet.service";
import { getSettings } from "@/services/settings.service";
import { generateMarksheetPdf } from "@/services/pdf/marksheet-pdf";
import { pdfResponse } from "@/services/pdf/response";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withErrors(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  const sheet = await getMarksheet(id);
  if (!sheet) throw new ApiError(404, "Marksheet not found");
  const bytes = await generateMarksheetPdf(sheet, await getSettings());
  return pdfResponse(bytes, `marksheet-${sheet.marksheetId}.pdf`, new URL(req.url).searchParams.has("inline"));
});
