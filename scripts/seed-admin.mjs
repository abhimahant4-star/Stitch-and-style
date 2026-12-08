/**
 * Creates the first admin account (or resets its password if the email already exists).
 * Usage: npm run seed:admin   (reads MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD from .env.local / .env)
 */
import { config } from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

config({ path: ".env.local" });
config();

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = "Academy Admin" } = process.env;

if (!MONGODB_URI) fail("MONGODB_URI is missing in .env.local");
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) fail("ADMIN_EMAIL and ADMIN_PASSWORD are required in .env.local");
if (ADMIN_PASSWORD.length < 10) fail("ADMIN_PASSWORD must be at least 10 characters");

function fail(msg) {
  console.error(`✖ ${msg}`);
  process.exit(1);
}

const AdminSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true, trim: true },
    passwordHash: String,
    role: { type: String, default: "admin" },
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  { timestamps: true },
);
const Admin = mongoose.models.Admin || mongoose.model("Admin", AdminSchema);

try {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const email = ADMIN_EMAIL.toLowerCase().trim();
  const existing = await Admin.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.name = ADMIN_NAME;
    existing.isActive = true;
    await existing.save();
    console.log(`✔ Admin ${email} already existed — password has been reset.`);
  } else {
    await Admin.create({ name: ADMIN_NAME, email, passwordHash, role: "admin", isActive: true });
    console.log(`✔ Admin ${email} created.`);
  }
  console.log("  Sign in at /admin/login. You can now remove ADMIN_PASSWORD from .env.local.");
} catch (err) {
  fail(err instanceof Error ? err.message : String(err));
} finally {
  await mongoose.disconnect();
}
