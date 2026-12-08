import { ok, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { listCourseNames } from "@/services/student.service";

export const GET = withErrors(async () => {
  await requireAdmin();
  return ok(await listCourseNames());
});
