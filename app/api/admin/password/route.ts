import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { ApiError, ok, readJson, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { changePasswordSchema } from "@/lib/validations/auth";
import Admin from "@/models/Admin";

export const PUT = withErrors(async (req: Request) => {
  const session = await requireAdmin();
  rateLimit(req, "change-password", 5, 15 * 60 * 1000);
  const { currentPassword, newPassword } = changePasswordSchema.parse(await readJson(req));
  await connectDB();
  const admin = await Admin.findById(session.sub).select("+passwordHash");
  if (!admin) throw new ApiError(404, "Admin not found");
  if (!(await bcrypt.compare(currentPassword, admin.passwordHash))) throw new ApiError(400, "Current password is incorrect");
  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  await admin.save();
  return ok({ updated: true });
});
