import { ok, readJson, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { studentSchema } from "@/lib/validations/student";
import { createStudent, listStudents } from "@/services/student.service";
import { parseListParams } from "@/services/pagination";

export const GET = withErrors(async (req: Request) => {
  await requireAdmin();
  return ok(await listStudents(parseListParams(req.url)));
});

export const POST = withErrors(async (req: Request) => {
  await requireAdmin();
  const input = studentSchema.parse(await readJson(req));
  return ok(await createStudent(input), 201);
});
