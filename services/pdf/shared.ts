import "server-only";
import { PDFDocument, PDFFont, PDFImage, PDFPage, degrees, radians, rgb, type RGB } from "pdf-lib";
import QRCode from "qrcode";
import { readFile } from "node:fs/promises";
import { loadDbImage } from "@/lib/media-store";
import path from "node:path";
import { PUBLIC_SITE_URL } from "@/lib/constants";

export const C = {
  burgundy: rgb(0.42, 0.12, 0.21),
  burgundyDark: rgb(0.25, 0.07, 0.13),
  gold: rgb(0.79, 0.65, 0.42),
  goldDark: rgb(0.58, 0.44, 0.25),
  ivory: rgb(0.99, 0.975, 0.95),
  charcoal: rgb(0.12, 0.1, 0.11),
  muted: rgb(0.36, 0.33, 0.34),
  line: rgb(0.88, 0.84, 0.78),
  white: rgb(1, 1, 1),
  green: rgb(0.13, 0.45, 0.27),
  red: rgb(0.72, 0.13, 0.15),
};

/** Standard PDF fonts only support WinAnsi characters; replace anything else safely. */
export function safe(text: string | undefined | null): string {
  if (!text) return "";
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\x20-\x7E\xA0-\xFF–—‘’“”•]/g, "?");
}

export function centerText(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color: RGB, cx?: number) {
  const t = safe(text);
  const width = font.widthOfTextAtSize(t, size);
  const x = (cx ?? page.getWidth() / 2) - width / 2;
  page.drawText(t, { x, y, size, font, color });
  return width;
}

/** Shrinks font size until the text fits the max width. */
export function fitSize(text: string, font: PDFFont, size: number, maxWidth: number, min = 10) {
  let s = size;
  while (s > min && font.widthOfTextAtSize(safe(text), s) > maxWidth) s -= 1;
  return s;
}

export function spaced(text: string) {
  return text.split("").join(" ");
}

export async function qrImage(doc: PDFDocument, url: string): Promise<PDFImage> {
  const buf = await QRCode.toBuffer(url, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 240,
    color: { dark: "#3f1320", light: "#ffffff" },
  });
  return doc.embedPng(buf);
}

/** Reads image bytes from a URL, or from /public when given a site path like /brand/logo.png. */
export async function loadImageBytes(ref: string): Promise<Uint8Array | null> {
  if (ref.startsWith("/api/media/")) return loadDbImage(ref);
  if (ref.startsWith("/") && !ref.startsWith("//")) {
    const publicDir = path.join(process.cwd(), "public");
    const file = path.normalize(path.join(publicDir, ref));
    if (!file.startsWith(publicDir + path.sep)) return null; // never read outside /public
    return new Uint8Array(await readFile(file));
  }
  const url = ref.includes("res.cloudinary.com") ? ref.replace("/upload/", "/upload/f_png/") : ref;
  const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
  return res.ok ? new Uint8Array(await res.arrayBuffer()) : null;
}

/** Tries to embed a PNG/JPEG image (logo, stamp). Returns null so callers can draw a fallback instead. */
export async function tryEmbedImage(doc: PDFDocument, ref?: string): Promise<PDFImage | null> {
  if (!ref) return null;
  try {
    const bytes = await loadImageBytes(ref);
    if (!bytes) return null;
    if (bytes[0] === 0x89 && bytes[1] === 0x50) return await doc.embedPng(bytes);
    if (bytes[0] === 0xff && bytes[1] === 0xd8) return await doc.embedJpg(bytes);
    return null;
  } catch {
    return null;
  }
}

export const tryEmbedLogo = tryEmbedImage;

export function drawMonogram(page: PDFPage, cx: number, cy: number, r: number, font: PDFFont) {
  page.drawCircle({ x: cx, y: cy, size: r, color: C.burgundy });
  page.drawCircle({ x: cx, y: cy, size: r - 3, borderColor: C.gold, borderWidth: 0.8 });
  const t = "S&S";
  const size = r * 0.72;
  const w = font.widthOfTextAtSize(t, size);
  page.drawText(t, { x: cx - w / 2, y: cy - size * 0.33, size, font, color: C.gold });
}

export function drawLogo(page: PDFPage, logo: PDFImage | null, cx: number, cy: number, r: number, font: PDFFont) {
  if (!logo) return drawMonogram(page, cx, cy, r, font);
  const scale = Math.min((r * 2) / logo.width, (r * 2) / logo.height);
  const w = logo.width * scale;
  const h = logo.height * scale;
  page.drawImage(logo, { x: cx - w / 2, y: cy - h / 2, width: w, height: h });
}

const SEAL_INK = rgb(0.16, 0.3, 0.66);

/** Round blue ink stamp with the academy name around the edge (used when no stamp image is uploaded). */
export function inkStamp(page: PDFPage, cx: number, cy: number, sansBold: PDFFont, serifBold: PDFFont) {
  const r = 38;
  page.drawCircle({ x: cx, y: cy, size: r, borderColor: SEAL_INK, borderWidth: 2.6, borderOpacity: 0.82, opacity: 0 });
  page.drawCircle({ x: cx, y: cy, size: r - 14, borderColor: SEAL_INK, borderWidth: 1.2, borderOpacity: 0.82, opacity: 0 });
  const text = "STITCH & STYLE * PAONTA SAHIB * ";
  const size = 7.4;
  const radius = r - 9.8;
  const total = sansBold.widthOfTextAtSize(text, size) * 1.02;
  let angle = Math.PI / 2 + Math.min(total / radius, Math.PI * 2) / 2;
  for (const ch of text) {
    const w = sansBold.widthOfTextAtSize(ch, size);
    const a = angle - w / 2 / radius;
    page.drawText(ch, {
      x: cx + Math.cos(a) * radius - (Math.sin(a) * w) / 2,
      y: cy + Math.sin(a) * radius + (Math.cos(a) * w) / 2,
      size,
      font: sansBold,
      color: SEAL_INK,
      opacity: 0.82,
      rotate: degrees((a * 180) / Math.PI - 90),
    });
    angle -= (w * 1.02) / radius;
  }
  centerText(page, "S&S", cy - 6, serifBold, 18, SEAL_INK, cx);
}

/** Draws the uploaded academy stamp if there is one, otherwise the blue ink stamp. */
export function drawSeal(page: PDFPage, cx: number, cy: number, serifBold: PDFFont, sansBold: PDFFont, stamp?: PDFImage | null) {
  if (!stamp) return inkStamp(page, cx, cy, sansBold, serifBold);
  const box = 84;
  const scale = Math.min(box / stamp.width, box / stamp.height);
  const w = stamp.width * scale;
  const h = stamp.height * scale;
  page.drawImage(stamp, { x: cx - w / 2, y: cy - h / 2, width: w, height: h, opacity: 0.92 });
}

export function drawWatermark(page: PDFPage, text: string, font: PDFFont) {
  const size = 90;
  const w = font.widthOfTextAtSize(text, size);
  const { width, height } = page.getSize();
  const angle = Math.atan2(height, width);
  page.drawText(text, {
    x: width / 2 - (w / 2) * Math.cos(angle),
    y: height / 2 - (w / 2) * Math.sin(angle),
    size,
    font,
    color: C.red,
    opacity: 0.18,
    rotate: radians(angle),
  });
}

/**
 * Public address printed on certificates and marksheets (text and QR code). A printed document must
 * be verifiable from any phone, so a local development address (localhost) is never used: it falls
 * back to the public site. Set NEXT_PUBLIC_SITE_URL on the host (e.g. a custom domain) to change it.
 */
export function siteUrl() {
  const url = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  const local = !url || /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|[^/]+\.localhost)(:\d+)?(\/|$)/i.test(url);
  return (local ? PUBLIC_SITE_URL : url).replace(/\/$/, "");
}

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
}
