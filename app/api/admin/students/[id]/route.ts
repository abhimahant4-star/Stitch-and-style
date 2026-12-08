import { ApiError, assertObjectId, ok, readJson, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { studentSchema } from "@/lib/validations/student";
import { deleteStudent, getStudent, updateStudent } from "@/services/student.service";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withErrors(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  const student = await getStudent(id);
  if (!student) throw new ApiError(404, "Student not found");
  return ok(student);
});

export const PUT = withErrors(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  const input = studentSchema.parse(await readJson(req));
  return ok(await updateStudent(id, input));
});

export const DELETE = withErrors(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  assertObjectId(id);
  await deleteStudent(id);
  return ok({ deleted: true });
});
