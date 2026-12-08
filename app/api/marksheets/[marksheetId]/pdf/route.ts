import { ApiError, withErrors } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { marksheetQuerySchema } from "@/lib/validations/marksheet";
import { getMarksheetByCode } from "@/services/marksheet.service";
import { getSettings } from "@/services/settings.service";
import { generateMarksheetPdf } from "@/services/pdf/marksheet-pdf";
import { pdfResponse } from "@/services/pdf/response";

type Ctx = { params: Promise<{ marksheetId: string }> };

export const GET = withErrors(async (req: Request, { params }: Ctx) => {
  rateLimit(req, "marksheet-pdf", 10, 60 * 1000);
  const marksheetId = marksheetQuerySchema.parse((await params).marksheetId);
  const sheet = await getMarksheetByCode(marksheetId);
  if (!sheet) throw new ApiError(404, "Marksheet not found");
  const bytes = await generateMarksheetPdf(sheet, await getSettings());
  return pdfResponse(bytes, `marksheet-${sheet.marksheetId}.pdf`);
});
