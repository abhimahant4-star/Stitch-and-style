import { ok, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { listEnquiries } from "@/services/enquiry.service";
import { parseListParams } from "@/services/pagination";

export const GET = withErrors(async (req: Request) => {
  await requireAdmin();
  return ok(await listEnquiries(parseListParams(req.url)));
});
