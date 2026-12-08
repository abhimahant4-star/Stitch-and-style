import { connectDB } from "@/lib/db";
import Media from "@/models/Media";

type Ctx = { params: Promise<{ file: string }> };

/** Public image delivery for uploads stored in MongoDB: /api/media/<id>.<ext> */
export async function GET(_req: Request, { params }: Ctx) {
  const m = /^([a-f\d]{24})\.(?:jpe?g|png|webp)$/i.exec((await params).file);
  if (!m) return new Response("Not found", { status: 404 });
  await connectDB();
  const doc = await Media.findById(m[1]).select("data contentType").lean();
  if (!doc) return new Response("Not found", { status: 404 });
  const body = Buffer.from(doc.data.buffer, doc.data.byteOffset, doc.data.byteLength);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": doc.contentType,
      "Content-Length": String(body.byteLength),
      // Each upload gets a new id, so the bytes behind a URL never change
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
