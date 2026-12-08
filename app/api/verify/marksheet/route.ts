import { ApiError, ok, withErrors } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { marksheetQuerySchema } from "@/lib/validations/marksheet";
import { findPublicMarksheets } from "@/services/marksheet.service";

/** Public: look up marksheets by Marksheet ID or Roll Number (read-only). */
export const GET = withErrors(async (req: Request) => {
  rateLimit(req, "verify-marksheet", 30, 60 * 1000);
  const q = marksheetQuerySchema.parse(new URL(req.url).searchParams.get("q") ?? "");
  const results = await findPublicMarksheets(q);
  if (results.length === 0) throw new ApiError(404, "No marksheet found for this ID or roll number");
  return ok(results);
});
