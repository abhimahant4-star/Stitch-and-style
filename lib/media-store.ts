import "server-only";
import { connectDB } from "@/lib/db";
import Media from "@/models/Media";

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_EDGE = 2000;

/** Checks the file's real format from its first bytes (never trust the browser-supplied type). */
export function sniffImageType(buf: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.length > 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

/**
 * Resizes (max 2000px), strips metadata and re-encodes: PNG when the image has transparency
 * (logos, stamps), otherwise JPEG. Both can also be embedded in the certificate PDFs.
 * Falls back to the original bytes if the image library is unavailable.
 */
type ImageType = "image/jpeg" | "image/png" | "image/webp";

async function normalise(buf: Buffer, type: ImageType): Promise<{ data: Buffer; contentType: ImageType; width?: number; height?: number }> {
  try {
    const sharp = (await import("sharp")).default;
    const img = sharp(buf, { failOn: "error" }).rotate();
    const meta = await img.metadata();
    const resized = img.resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true });
    const out = meta.hasAlpha
      ? await resized.png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer({ resolveWithObject: true })
      : await resized.jpeg({ quality: 85, mozjpeg: true }).toBuffer({ resolveWithObject: true });
    return { data: out.data, contentType: meta.hasAlpha ? ("image/png" as const) : ("image/jpeg" as const), width: out.info.width, height: out.info.height };
  } catch {
    return { data: buf, contentType: type, width: undefined, height: undefined };
  }
}

/** Saves an uploaded image to MongoDB and returns its public URL path. */
export async function storeImageInDb(buf: Buffer, type: ImageType, folder: string): Promise<string> {
  await connectDB();
  const img = await normalise(buf, type);
  const doc = await Media.create({ ...img, size: img.data.length, folder });
  return `/api/media/${doc._id.toString()}.${EXT[img.contentType] ?? "jpg"}`;
}

/** Loads a stored image by its /api/media/... path (used when building PDFs). */
export async function loadDbImage(ref: string): Promise<Uint8Array | null> {
  const m = /^\/api\/media\/([a-f\d]{24})\.(?:jpe?g|png|webp)$/i.exec(ref);
  if (!m) return null;
  await connectDB();
  const doc = await Media.findById(m[1]).select("data").lean();
  return doc ? new Uint8Array(doc.data.buffer, doc.data.byteOffset, doc.data.byteLength) : null;
}
