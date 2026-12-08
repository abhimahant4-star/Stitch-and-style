import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { ok, readJson, withErrors, ApiError } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations/auth";
import { createSessionCookie } from "@/lib/auth";
import Admin from "@/models/Admin";

// Compared against when the email does not exist, so response timing does not reveal valid emails
let dummyHash: string | null = null;
const getDummyHash = () => (dummyHash ??= bcrypt.hashSync("not-a-real-password", 12));

export const POST = withErrors(async (req: Request) => {
  rateLimit(req, "login", 5, 15 * 60 * 1000); // 5 attempts per 15 minutes per IP
  const { email, password } = loginSchema.parse(await readJson(req));

  await connectDB();
  const admin = await Admin.findOne({ email }).select("+passwordHash");
  const valid = await bcrypt.compare(password, admin?.passwordHash ?? getDummyHash());
  if (!admin || !valid || !admin.isActive) throw new ApiError(401, "Invalid email or password");

  admin.lastLoginAt = new Date();
  await admin.save();
  await createSessionCookie({ sub: String(admin._id), email: admin.email, name: admin.name, role: "admin" });
  return ok({ name: admin.name, email: admin.email });
});
