import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { degrees, rgb, type PDFDocument, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import type { CertificateDTO, SiteSettings } from "@/types";
import { ART_HEIGHT, FASHION_ART } from "@/lib/certificate-art";
import { credentialsLine } from "@/utils/format";
import { C, centerText, fitSize, safe, spaced } from "./shared";

/**
 * "Institute" certificate, laid out like a traditional Indian fashion-institute certificate:
 * dark frame, round emblem top-left, the institute name in script, "CERTIFICATE" underlined,
 * dotted lines filled in by hand (Son/Daughter/Wife of with a tick, duration, session, grade),
 * Centre Director's signature bottom-left, a round ink stamp, and fashion figures on the right.
 * A small QR code keeps it verifiable online.
 */

const FRAME = rgb(0.18, 0.05, 0.1);
const TITLE_INK = rgb(0.2, 0.06, 0.12);
const PEN = rgb(0.1, 0.12, 0.24); // blue-black pen for the filled-in details
const SEAL_INK = rgb(0.16, 0.3, 0.66);

type Fonts = { serif: PDFFont; serifBold: PDFFont; serifItalic: PDFFont; serifBoldItalic: PDFFont; sans: PDFFont; sansBold: PDFFont };
type InstFonts = Fonts & { script: PDFFont | null; hand: PDFFont | null };
type Part = string | { value: string; weight?: number; upper?: boolean; print?: boolean };

const LEFT = 84;
const RIGHT = 584; // the writing area ends here; the illustration sits to the right
const LABEL = 13;
const VALUE = 17;

const fontFile = (name: string) => readFile(path.join(process.cwd(), "services", "pdf", "fonts", name));

/** Embeds the script (title) and handwriting (filled-in details) fonts; falls back to Times if unavailable. */
export async function embedInstituteFonts(doc: PDFDocument) {
  try {
    doc.registerFontkit(fontkit);
    const [script, hand] = await Promise.all([
      fontFile("GreatVibes-Regular.woff").then((b) => doc.embedFont(b, { subset: true })),
      fontFile("Kalam-Bold.woff").then((b) => doc.embedFont(b, { subset: true })),
    ]);
    return { script, hand };
  } catch {
    return { script: null, hand: null };
  }
}

/** One printed line: fixed words, then dotted blanks with the details written over them in "pen". */
function fillLine(page: PDFPage, y: number, parts: Part[], f: InstFonts, from = LEFT, to = RIGHT) {
  const gap = 4;
  const labelW = parts.reduce((w, p) => (typeof p === "string" ? w + f.serif.widthOfTextAtSize(safe(p), LABEL) : w), 0);
  const blanks = parts.filter((p): p is Exclude<Part, string> => typeof p !== "string");
  const weights = blanks.reduce((w, b) => w + (b.weight ?? 1), 0);
  const free = Math.max(0, to - from - labelW - gap * 2 * blanks.length);
  const pen = f.hand ?? f.serifBoldItalic;

  let x = from;
  for (const p of parts) {
    if (typeof p === "string") {
      const t = safe(p);
      page.drawText(t, { x, y, size: LABEL, font: f.serif, color: C.charcoal });
      x += f.serif.widthOfTextAtSize(t, LABEL);
      continue;
    }
    const w = (free * (p.weight ?? 1)) / weights;
    const x0 = x + gap;
    page.drawLine({ start: { x: x0, y: y - 1.5 }, end: { x: x0 + w, y: y - 1.5 }, thickness: 0.8, color: C.charcoal, dashArray: [0.8, 2], lineCap: 1 });
    const raw = safe(p.upper ? p.value.toUpperCase() : p.value);
    if (raw) {
      // Codes like roll numbers are printed: in handwriting "1" and "I" look alike
      const font = p.print ? f.serifBold : pen;
      const size = fitSize(raw, font, p.print ? VALUE - 2 : VALUE, w - 6, 9);
      centerText(page, raw, y + 1.5, font, size, PEN, x0 + w / 2);
    }
    x = x0 + w + gap;
  }
}

/** A pen tick written above the relation that applies. */
function tick(page: PDFPage, x: number, y: number) {
  page.drawSvgPath("M 0 5 L 3 9 L 10 0", { x, y, borderColor: PEN, borderWidth: 1.3, borderLineCap: 1 });
}

/** Gold "ISO 9001:2015 CERTIFIED" badge, top-right. */
function isoBadge(page: PDFPage, cx: number, cy: number, standard: string, certNo: string | undefined, f: Fonts) {
  const [name, ...rest] = standard.trim().split(/\s+/); // "ISO", "9001:2015"
  page.drawCircle({ x: cx, y: cy, size: 33, color: rgb(0.99, 0.97, 0.92), borderColor: C.goldDark, borderWidth: 2 });
  page.drawCircle({ x: cx, y: cy, size: 29, borderColor: C.gold, borderWidth: 0.6, opacity: 0 });
  centerText(page, name ?? "ISO", cy + 6, f.serifBold, 17, TITLE_INK, cx);
  if (rest.length) centerText(page, rest.join(" "), cy - 4, f.sansBold, 7.5, TITLE_INK, cx);
  centerText(page, spaced("CERTIFIED"), cy - 13, f.sansBold, 5, C.goldDark, cx);
  if (certNo) centerText(page, safe(certNo), cy - 21, f.sans, 4.6, C.muted, cx);
}

/** Round ink stamp with the academy name around the edge (used when no stamp image is uploaded). */
export function inkStamp(page: PDFPage, cx: number, cy: number, f: Fonts) {
  const r = 38;
  page.drawCircle({ x: cx, y: cy, size: r, borderColor: SEAL_INK, borderWidth: 2.6, borderOpacity: 0.82, opacity: 0 });
  page.drawCircle({ x: cx, y: cy, size: r - 14, borderColor: SEAL_INK, borderWidth: 1.2, borderOpacity: 0.82, opacity: 0 });
  const text = "STITCH & STYLE * PAONTA SAHIB * ";
  const size = 7.4;
  const radius = r - 9.8;
  const total = f.sansBold.widthOfTextAtSize(text, size) * 1.02;
  let angle = Math.PI / 2 + Math.min(total / radius, Math.PI * 2) / 2;
  for (const ch of text) {
    const w = f.sansBold.widthOfTextAtSize(ch, size);
    const a = angle - w / 2 / radius;
    page.drawText(ch, {
      x: cx + Math.cos(a) * radius - (Math.sin(a) * w) / 2,
      y: cy + Math.sin(a) * radius + (Math.cos(a) * w) / 2,
      size,
      font: f.sansBold,
      color: SEAL_INK,
      opacity: 0.82,
      rotate: degrees((a * 180) / Math.PI - 90),
    });
    angle -= (w * 1.02) / radius;
  }
  centerText(page, "S&S", cy - 6, f.serifBold, 18, SEAL_INK, cx);
}

function hex(c: string): RGB {
  const n = parseInt(c.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** Draws the shared fashion illustration with its top-left corner at (x, top). */
function drawArt(page: PDFPage, x: number, top: number, scale: number) {
  for (const s of FASHION_ART) {
    page.drawSvgPath(s.d, {
      x,
      y: top,
      scale,
      color: s.fill ? hex(s.fill) : undefined,
      opacity: s.fill ? (s.opacity ?? 1) : undefined,
      borderColor: s.stroke ? hex(s.stroke) : undefined,
      borderWidth: s.stroke ? (s.width ?? 1) * scale : undefined,
      borderOpacity: s.stroke ? (s.opacity ?? 1) : undefined,
      borderDashArray: s.dash,
      borderLineCap: s.stroke ? 1 : undefined,
    });
  }
}

/** Date written as on a paper certificate, e.g. 5-6-2025. */
function penDate(iso: string) {
  const d = new Date(iso);
  return `${d.getUTCDate()}-${d.getUTCMonth() + 1}-${d.getUTCFullYear()}`;
}

export function drawInstituteCertificate(
  page: PDFPage,
  cert: CertificateDTO,
  settings: SiteSettings,
  f: InstFonts,
  images: { logo: PDFImage | null; stamp: PDFImage | null; qr: PDFImage },
  verifyUrl: string,
) {
  const { width: W, height: H } = page.getSize();

  // ---- Frame: dark border, ivory card, "glitter" rule ----
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: FRAME });
  page.drawRectangle({ x: 26, y: 26, width: W - 52, height: H - 52, color: C.ivory });
  page.drawRectangle({ x: 34, y: 34, width: W - 68, height: H - 68, borderColor: C.goldDark, borderWidth: 0.5 });
  page.drawRectangle({ x: 36.5, y: 36.5, width: W - 73, height: H - 73, borderColor: rgb(0.55, 0.4, 0.25), borderWidth: 2.4, borderDashArray: [0.7, 0.9] });
  page.drawRectangle({ x: 39, y: 39, width: W - 78, height: H - 78, borderColor: C.goldDark, borderWidth: 0.5 });

  // ---- Round emblem, top-left ----
  const ex = 116;
  const ey = H - 108;
  page.drawCircle({ x: ex, y: ey, size: 52, color: rgb(0.985, 0.965, 0.93), borderColor: C.line, borderWidth: 1 });
  page.drawCircle({ x: ex, y: ey, size: 47, borderColor: C.gold, borderWidth: 0.6, opacity: 0 });
  if (images.logo) {
    const sc = Math.min(78 / images.logo.width, 62 / images.logo.height);
    page.drawImage(images.logo, { x: ex - (images.logo.width * sc) / 2, y: ey - (images.logo.height * sc) / 2 + 4, width: images.logo.width * sc, height: images.logo.height * sc });
  }

  // ---- Heading ----
  const hx = 440;
  if (f.script) {
    const size = fitSize("Stitch & Style", f.script, 66, 470, 40);
    centerText(page, "Stitch & Style", H - 120, f.script, size, TITLE_INK, hx);
  } else {
    centerText(page, "Stitch & Style", H - 112, f.serifBoldItalic, 46, TITLE_INK, hx);
  }
  centerText(page, "Academy & Boutique", H - 150, f.serifBoldItalic, 16, C.charcoal, hx);
  centerText(page, "Fashion Designing Institute", H - 176, f.serifItalic, 20, C.charcoal, hx);
  centerText(page, "Paonta Sahib", H - 201, f.serifItalic, 19, C.charcoal, hx);
  if (settings.isoStandard) centerText(page, spaced(`AN ${settings.isoStandard.toUpperCase()} CERTIFIED INSTITUTE`), H - 216, f.sansBold, 6.4, C.goldDark, hx);
  if (settings.isoStandard) isoBadge(page, 764, H - 92, settings.isoStandard, settings.isoCertificateNumber, f);
  if (settings.societyRegNumber) {
    // Society registration, printed under the badge like on the registration certificate
    const regY = settings.isoStandard ? H - 137 : H - 70;
    centerText(page, "Regd. No.", regY, f.sansBold, 5.6, C.goldDark, 764);
    centerText(page, safe(settings.societyRegNumber), regY - 9, f.serifBold, 8.5, TITLE_INK, 764);
  }

  const titleY = H - 246;
  const tw = centerText(page, "CERTIFICATE", titleY, f.serifBold, 31, C.charcoal, hx);
  page.drawLine({ start: { x: hx - tw / 2, y: titleY - 5 }, end: { x: hx + tw / 2, y: titleY - 5 }, thickness: 1.4, color: C.charcoal });

  // ---- Body ----
  const rel = cert.relation ?? "Daughter";
  const step = 34;
  let y = titleY - 42;
  fillLine(page, y, ["This is to certify that", { value: cert.studentName, upper: true }], f);

  y -= step;
  let wx = LEFT;
  for (const word of ["Son", "/", "Daughter", "/", "Wife"]) {
    const w = f.serif.widthOfTextAtSize(word, LABEL);
    if (word === rel) tick(page, wx + w / 2 - 3, y + 24);
    wx += w;
  }
  fillLine(page, y, ["Son/Daughter/Wife of Mr.", { value: cert.guardianName ?? "", upper: true }], f);

  y -= step;
  fillLine(page, y, ["Has successfully completed his/her", { value: cert.courseName }, "course"], f);

  y -= step;
  fillLine(page, y, ["during the period of duration", { value: cert.duration ?? "", upper: true, weight: 1.1 }, "for the Session", { value: cert.session ?? "" }], f);

  y -= step;
  fillLine(page, y, ["with", { value: cert.grade ?? "", weight: 1 }, "Grade from Stitch and Style Academy and Boutique,"], f);

  y -= step;
  fillLine(page, y, ["Paonta Sahib (H.P.)    Date of Issue", { value: penDate(cert.issueDate) }, "Roll No.", { value: cert.enrollmentNumber, upper: true, print: true }], f);

  // ---- Footer: Centre Director (left) · stamp (centre) · QR (right of the writing area) ----
  page.drawText("Centre Director Sign.", { x: LEFT - 6, y: 56, size: 13, font: f.serifBoldItalic, color: C.charcoal });

  const sealX = 360;
  const sealY = 80;
  if (images.stamp) {
    const box = 92;
    const sc = Math.min(box / images.stamp.width, box / images.stamp.height);
    page.drawImage(images.stamp, { x: sealX - (images.stamp.width * sc) / 2, y: sealY - (images.stamp.height * sc) / 2, width: images.stamp.width * sc, height: images.stamp.height * sc, opacity: 0.9 });
  } else {
    inkStamp(page, sealX, sealY, f);
  }

  const qx = 466;
  page.drawImage(images.qr, { x: qx, y: 50, width: 50, height: 50 });
  page.drawText("Scan to verify", { x: qx + 56, y: 88, size: 7, font: f.sansBold, color: C.charcoal });
  page.drawText(safe(cert.certificateId), { x: qx + 56, y: 78, size: 6.5, font: f.sans, color: C.muted });
  const host = verifyUrl.replace(/^https?:\/\//, "").replace(/\?.*$/, "");
  page.drawText(safe(host), { x: qx + 56, y: 68, size: fitSize(host, f.sans, 6, 60, 4), font: f.sans, color: C.burgundy });

  // ---- Fashion illustration ----
  drawArt(page, 604, H - 150, 384 / ART_HEIGHT);

  // ---- Registration line on the dark frame ----
  // ---- Credentials on the dark frame: ISO / Udyam / GSTIN, then the firm registration ----
  const frameText = rgb(0.91, 0.84, 0.69);
  const creds = credentialsLine(settings, "   •   ");
  if (creds) centerText(page, creds, 15, f.sans, fitSize(creds, f.sans, 6.5, W - 80, 5), frameText, W / 2);
  if (settings.registration) centerText(page, settings.registration, 6, f.sans, fitSize(settings.registration, f.sans, 6, W - 80, 5), frameText, W / 2);
}
