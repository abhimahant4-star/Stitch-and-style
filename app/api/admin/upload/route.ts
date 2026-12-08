import { ApiError, ok, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { isCloudinaryConfigured, uploadImage } from "@/lib/cloudinary";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export const POST = withErrors(async (req: Request) => {
  await requireAdmin();
  rateLimit(req, "upload", 30, 10 * 60 * 1000);
  if (!isCloudinaryConfigured()) {
    throw new ApiError(503, "Image uploads are not configured. Add Cloudinary keys to .env.local or paste an image URL.");
  }
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw new ApiError(400, "No file received");
  if (!ALLOWED.includes(file.type)) throw new ApiError(415, "Only JPG, PNG or WebP images are allowed");
  if (file.size > MAX_BYTES) throw new ApiError(413, "Image must be 5 MB or smaller");
  const folder = String(form.get("folder") ?? "general").replace(/[^a-z0-9-]/gi, "").slice(0, 30) || "general";
  const url = await uploadImage(Buffer.from(await file.arrayBuffer()), folder);
  return ok({ url }, 201);
});
