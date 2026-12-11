import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import { BRAND_LOGO } from "@/lib/constants";
import type { CertificateDTO, SiteSettings } from "@/types";
import { certificateWording, withoutBoutique } from "@/utils/format";
import { C, centerText, drawWatermark, fitSize, fmtDate, loadImageBytes, qrImage, safe, tryEmbedImage } from "./shared";

/**
 * "Signature" certificate (the design the client chose): ivory page with a fine gold frame and
 * corner fans, two fashion illustrations standing on Art-Deco sunrays, a sunburst behind the logo,
 * a guilloche rosette and logo watermark behind the text, QR top-left, ISO badge top-right, the
 * blue ink stamp, a gold "Excellence" foil seal and the centre director's signature.
 *
 * Carries every detail of the earlier certificates: Sr. No., Society Regd. No., ISO standard /
 * certificate no. / validity, Udyam, GSTIN, firm registration, signatory, roll no., issue date,
 * relation and guardian, course, duration, session and grade. The academy name is printed without
 * "and Boutique".
 */

type Fonts = {
  serif: PDFFont;
  serifBold: PDFFont;
  serifItalic: PDFFont;
  serifBoldItalic: PDFFont;
  sans: PDFFont;
  sansBold: PDFFont;
  script: PDFFont; // Great Vibes
  display: PDFFont; // Cinzel Bold
  body: PDFFont; // Cormorant Garamond SemiBold
  bodyItalic: PDFFont; // Cormorant Garamond SemiBold Italic
};

type Seg = { t: string; font: PDFFont; size: number; color: RGB };

/**
 * Fashion illustrations (backgrounds removed): the lily figure from Pixabay (free for commercial use,
 * Pixabay Content License) and the black-and-gold gown cut from the client's own sample design —
 * see public/images/certificate-art/SOURCES.md.
 */
const ART = {
  gown: "/images/certificate-art/gown-black-gold.png",
  calla: "/images/certificate-art/gown-calla-lily.png",
} as const;

// ---------------------------------------------------------------- palette

const IVORY = rgb(0.995, 0.985, 0.96);
const GOLD = C.gold;
const GOLD_DARK = C.goldDark;
const GOLD_LIGHT = rgb(0.93, 0.83, 0.58);
const INK = rgb(0.1, 0.1, 0.16); // deep navy-black for the headings and name
const BODY = C.charcoal;
const MUTED = C.muted;
const ISO_BLUE = rgb(0.13, 0.3, 0.62);
const SEAL_INK = rgb(0.16, 0.3, 0.66);

// ---------------------------------------------------------------- fonts

const fontFile = (name: string) => readFile(path.join(process.cwd(), "services", "pdf", "fonts", name));

async function embedFonts(doc: PDFDocument): Promise<Fonts> {
  const [serif, serifBold, serifItalic, serifBoldItalic, sans, sansBold] = await Promise.all([
    doc.embedFont(StandardFonts.TimesRoman),
    doc.embedFont(StandardFonts.TimesRomanBold),
    doc.embedFont(StandardFonts.TimesRomanItalic),
    doc.embedFont(StandardFonts.TimesRomanBoldItalic),
    doc.embedFont(StandardFonts.Helvetica),
    doc.embedFont(StandardFonts.HelveticaBold),
  ]);
  doc.registerFontkit(fontkit);
  const custom = async (file: string, fallback: PDFFont) => {
    try {
      return await doc.embedFont(await fontFile(file), { subset: true });
    } catch {
      return fallback; // fonts missing from the deployment: fall back to the standard PDF fonts
    }
  };
  const [script, display, body, bodyItalic] = await Promise.all([
    custom("GreatVibes-Regular.woff", serifBoldItalic),
    custom("Cinzel-Bold.woff", serifBold),
    custom("CormorantGaramond-SemiBold.woff", serif),
    custom("CormorantGaramond-SemiBoldItalic.woff", serifItalic),
  ]);
  return { serif, serifBold, serifItalic, serifBoldItalic, sans, sansBold, script, display, body, bodyItalic };
}

// ---------------------------------------------------------------- text helpers

function rightText(page: PDFPage, text: string, xRight: number, y: number, font: PDFFont, size: number, color: RGB) {
  const t = safe(text);
  page.drawText(t, { x: xRight - font.widthOfTextAtSize(t, size), y, size, font, color });
}

/** Mixed-font text centred on cx, shrunk proportionally if wider than maxW. */
function rich(page: PDFPage, segs: Seg[], y: number, cx: number, maxW: number) {
  const width = (k: number) => segs.reduce((w, s) => w + s.font.widthOfTextAtSize(safe(s.t), s.size * k), 0);
  const k = Math.min(1, maxW / Math.max(1, width(1)));
  let x = cx - width(k) / 2;
  for (const s of segs) {
    const t = safe(s.t);
    page.drawText(t, { x, y, size: s.size * k, font: s.font, color: s.color });
    x += s.font.widthOfTextAtSize(t, s.size * k);
  }
}

function fitCenter(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color: RGB, cx: number, maxW: number, min = 8) {
  return centerText(page, text, y, font, fitSize(text, font, size, maxW, min), color, cx);
}

/** Text along the top of a circle (reads clockwise, glyphs pointing outwards). */
function arcTop(page: PDFPage, text: string, cx: number, cy: number, radius: number, font: PDFFont, size: number, color: RGB, track = 1.08) {
  const t = safe(text);
  const total = font.widthOfTextAtSize(t, size) * track;
  let angle = Math.PI / 2 + total / radius / 2;
  for (const ch of t) {
    const w = font.widthOfTextAtSize(ch, size);
    const a = angle - w / 2 / radius;
    page.drawText(ch, { x: cx + Math.cos(a) * radius - (Math.sin(a) * w) / 2, y: cy + Math.sin(a) * radius + (Math.cos(a) * w) / 2, size, font, color, rotate: degrees((a * 180) / Math.PI - 90) });
    angle -= (w * track) / radius;
  }
}

/** Text along the bottom of a circle (reads left to right, glyphs pointing inwards). */
function arcBottom(page: PDFPage, text: string, cx: number, cy: number, radius: number, font: PDFFont, size: number, color: RGB, track = 1.08) {
  const t = safe(text);
  const total = font.widthOfTextAtSize(t, size) * track;
  let angle = (3 * Math.PI) / 2 - total / radius / 2;
  for (const ch of t) {
    const w = font.widthOfTextAtSize(ch, size);
    const a = angle + w / 2 / radius;
    page.drawText(ch, { x: cx + Math.cos(a) * radius + (Math.sin(a) * w) / 2, y: cy + Math.sin(a) * radius - (Math.cos(a) * w) / 2, size, font, color, rotate: degrees((a * 180) / Math.PI + 90) });
    angle += (w * track) / radius;
  }
}

// ---------------------------------------------------------------- drawing helpers

/** Points (page coords, y up) → an SVG path for drawSvgPath with the page-flip applied. */
function poly(page: PDFPage, pts: [number, number][], close = false) {
  const H = page.getHeight();
  return pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(2)} ${(H - y).toFixed(2)}`).join(" ") + (close ? " Z" : "");
}

function pathAbs(page: PDFPage, d: string, opts: Parameters<PDFPage["drawSvgPath"]>[1]) {
  page.drawSvgPath(d, { x: 0, y: page.getHeight(), ...opts });
}

/** Guilloche rosette: overlapping rotated ellipses with wavy rings, like the pattern on banknotes. */
function rosette(page: PDFPage, cx: number, cy: number, R: number, color: RGB, opacity: number, petals = 40, width = 0.35) {
  let d = "";
  const a = R * 0.45;
  const b = R * 0.16;
  for (let i = 0; i < petals; i++) {
    const th = (i / petals) * Math.PI * 2;
    const c = Math.cos(th);
    const s = Math.sin(th);
    for (let k = 0; k <= 48; k++) {
      const t = (k / 48) * Math.PI * 2;
      const ex = R * 0.55 + a * Math.cos(t);
      const ey = b * Math.sin(t);
      d += `${k ? "L" : "M"} ${(ex * c - ey * s).toFixed(2)} ${(ex * s + ey * c).toFixed(2)} `;
    }
  }
  for (const [r, amp, n, ph] of [
    [R * 1.05, R * 0.025, 60, 0],
    [R * 1.05, R * 0.025, 60, Math.PI],
    [R * 0.16, R * 0.02, 24, 0],
    [R * 0.16, R * 0.02, 24, Math.PI],
  ] as const) {
    for (let k = 0; k <= 360; k++) {
      const t = (k / 360) * Math.PI * 2;
      const rr = r + amp * Math.sin(n * t + ph);
      d += `${k ? "L" : "M"} ${(rr * Math.cos(t)).toFixed(2)} ${(rr * Math.sin(t)).toFixed(2)} `;
    }
  }
  page.drawSvgPath(d, { x: cx, y: cy, borderColor: color, borderWidth: width, borderOpacity: opacity });
}

/** Fine rays fanning out of a frame corner, with two arcs across them. */
function cornerFan(page: PDFPage, x: number, y: number, dx: number, dy: number, R: number) {
  let d = "";
  for (const r of [R * 0.34, R * 0.62]) {
    const pts: [number, number][] = [];
    for (let k = 0; k <= 24; k++) {
      const a = (k / 24) * (Math.PI / 2);
      pts.push([x + dx * r * Math.cos(a), y + dy * r * Math.sin(a)]);
    }
    d += poly(page, pts) + " ";
  }
  for (let k = 0; k <= 12; k++) {
    const a = (k / 12) * (Math.PI / 2);
    const len = k % 2 ? R * 0.8 : R;
    d += poly(page, [[x + dx * R * 0.12 * Math.cos(a), y + dy * R * 0.12 * Math.sin(a)], [x + dx * len * Math.cos(a), y + dy * len * Math.sin(a)]]) + " ";
  }
  pathAbs(page, d, { borderColor: GOLD, borderWidth: 0.55, borderOpacity: 0.9 });
}

/** Art-Deco sunrays rising from a stage line (behind each figure). */
function sunrays(page: PDFPage, px: number, base: number, spreadX: number, height: number) {
  let d = "";
  for (let k = 1; k < 20; k++) {
    const a = Math.PI * (k / 20);
    d += poly(page, [[px + 16 * Math.cos(a), base + 16 * Math.sin(a)], [px + spreadX * Math.cos(a), base + height * Math.sin(a)]]) + " ";
  }
  pathAbs(page, d, { borderColor: GOLD, borderWidth: 0.5, borderOpacity: 0.45 });
}

function drawFigure(page: PDFPage, img: PDFImage | undefined, cx: number, bottom: number, height: number) {
  if (!img) return;
  const width = (img.width / img.height) * height;
  page.drawImage(img, { x: cx - width / 2, y: bottom, width, height });
}

function star(page: PDFPage, cx: number, cy: number, r: number, color: RGB) {
  const pts: [number, number][] = [];
  for (let k = 0; k < 10; k++) {
    const a = Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 ? r * 0.42 : r;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  pathAbs(page, poly(page, pts, true), { color });
}

/** Gold foil seal with ribbon tails: "STITCH & STYLE ACADEMY" around the top, "EXCELLENCE" below. */
function foilSeal(page: PDFPage, f: Fonts, academy: string, cx: number, cy: number, r: number) {
  // ribbon tails (notched)
  for (const dir of [-1, 1]) {
    const x0 = cx + dir * r * 0.32;
    pathAbs(page, poly(page, [[x0 - 9, cy - r * 0.5], [x0 + 9, cy - r * 0.5], [x0 + dir * 12 + 9, cy - r - 26], [x0 + dir * 12, cy - r - 18], [x0 + dir * 12 - 9, cy - r - 26]], true), { color: GOLD, borderColor: GOLD_DARK, borderWidth: 0.6 });
  }
  // scalloped rim
  const pts: [number, number][] = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const rr = i % 2 ? r * 0.93 : r;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  pathAbs(page, poly(page, pts, true), { color: GOLD, borderColor: GOLD_DARK, borderWidth: 0.6 });
  page.drawCircle({ x: cx, y: cy, size: r * 0.86, color: GOLD_LIGHT, borderColor: GOLD_DARK, borderWidth: 0.9 });
  page.drawCircle({ x: cx, y: cy, size: r * 0.58, color: rgb(0.95, 0.87, 0.65), borderColor: GOLD_DARK, borderWidth: 0.6 });
  const name = safe(academy).toUpperCase();
  const size = Math.min(5.4, (Math.PI * r * 0.66 * 0.92) / Math.max(1, f.sansBold.widthOfTextAtSize(name, 1) * 1.08));
  arcTop(page, name, cx, cy, r * 0.65, f.sansBold, size, GOLD_DARK);
  arcBottom(page, "EXCELLENCE", cx, cy, r * 0.79, f.sansBold, 5.4, GOLD_DARK, 1.2);
  centerText(page, "S&S", cy - 5, f.display, r * 0.34, GOLD_DARK, cx);
  for (const dx of [-1, 1]) star(page, cx + dx * r * 0.34, cy + r * 0.3, 2.4, GOLD_DARK);
  star(page, cx, cy + r * 0.4, 2.8, GOLD_DARK);
}

/** Round ISO badge in blue. */
function isoBadge(page: PDFPage, f: Fonts, s: SiteSettings, cx: number, cy: number, r: number) {
  if (!s.isoStandard) return;
  const [name, ...rest] = s.isoStandard.trim().split(/\s+/);
  page.drawCircle({ x: cx, y: cy, size: r, color: rgb(0.98, 0.99, 1), borderColor: ISO_BLUE, borderWidth: 2.2 });
  page.drawCircle({ x: cx, y: cy, size: r - 5, borderColor: ISO_BLUE, borderWidth: 0.6, opacity: 0 });
  page.drawRectangle({ x: cx - r * 0.72, y: cy - r * 0.08, width: r * 1.44, height: r * 0.52, color: ISO_BLUE });
  centerText(page, name ?? "ISO", cy + r * 0.04, f.display, r * 0.4, C.white, cx);
  if (rest.length) centerText(page, rest.join(" "), cy - r * 0.32, f.sansBold, r * 0.21, ISO_BLUE, cx);
  centerText(page, "CERTIFIED", cy - r * 0.56, f.sansBold, r * 0.15, ISO_BLUE, cx);
}

/** Round blue ink stamp with the academy name around the edge (used when no stamp image is uploaded). */
function inkStamp(page: PDFPage, cx: number, cy: number, f: Fonts) {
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

/** "Daughter of Mr. GURDIT SINGH" */
function relationSegs(cert: CertificateDTO, f: Fonts, size: number): Seg[] {
  if (!cert.guardianName) return [];
  const rel = cert.relation ?? "Son/Daughter";
  return [
    { t: `${rel} of Mr. `, font: f.bodyItalic, size, color: BODY },
    { t: cert.guardianName.toUpperCase(), font: f.serifBold, size: size - 1.5, color: INK },
  ];
}

/** "of ONE YEAR duration during the session 2024-25 and has been awarded Grade A+." */
function tailSegs(cert: CertificateDTO, f: Fonts, size: number): Seg[] {
  const out: Seg[] = [];
  const plain = (t: string) => out.push({ t, font: f.bodyItalic, size, color: BODY });
  const bold = (t: string) => out.push({ t, font: f.serifBold, size: size - 1.5, color: INK });
  if (cert.duration) {
    plain("of ");
    bold(cert.duration.toUpperCase());
    plain(" duration ");
  }
  if (cert.session) {
    plain("during the session ");
    bold(cert.session);
  }
  if (cert.grade) {
    plain(out.length ? " and has been awarded Grade " : "and has been awarded Grade ");
    bold(cert.grade);
  }
  if (out.length) plain(".");
  return out;
}

/** The three credential lines at the foot of the certificate. */
function credentialLines(s: SiteSettings): string[] {
  const iso = s.isoStandard
    ? `${s.isoStandard} Certified${s.isoCertificateNumber ? ` (Cert. No. ${s.isoCertificateNumber}${s.isoValidUntil ? `, valid until ${s.isoValidUntil}` : ""})` : ""}`
    : "";
  const line1 = [iso, s.societyRegNumber && `Society Regd. No. ${s.societyRegNumber}`].filter(Boolean).join("   •   ");
  const line2 = [s.udyamNumber && `Udyam Reg. No. ${s.udyamNumber}`, s.gstin && `GSTIN ${s.gstin}`].filter(Boolean).join("   •   ");
  return [line1, line2, s.registration ?? ""].filter(Boolean);
}

// ---------------------------------------------------------------- the page

type Assets = { logo: PDFImage | null; stamp: PDFImage | null; qr: PDFImage; gown?: PDFImage; calla?: PDFImage; photo?: PDFImage };

const PHOTO_W = 64;
const PHOTO_H = 78;

/**
 * Loads the student's photo and crops it to a passport-style portrait (so any uploaded shape fits
 * the frame). Returns null when there is no photo or it cannot be read.
 */
async function embedStudentPhoto(doc: PDFDocument, ref?: string): Promise<PDFImage | null> {
  if (!ref) return null;
  try {
    const bytes = await loadImageBytes(ref);
    if (!bytes) return null;
    const sharp = (await import("sharp")).default;
    const jpg = await sharp(Buffer.from(bytes), { failOn: "error" })
      .rotate()
      .resize(PHOTO_W * 5, PHOTO_H * 5, { fit: "cover", position: sharp.strategy.attention })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 86 })
      .toBuffer();
    return await doc.embedJpg(jpg);
  } catch {
    return null;
  }
}

/** Passport-style photo in a gold frame; (cx, top) is the frame's top centre. */
function photoFrame(page: PDFPage, photo: PDFImage, cx: number, top: number) {
  const x = cx - PHOTO_W / 2;
  const y = top - PHOTO_H;
  page.drawRectangle({ x: x - 5, y: y - 5, width: PHOTO_W + 10, height: PHOTO_H + 10, color: C.white, borderColor: GOLD, borderWidth: 1.2 });
  page.drawRectangle({ x: x - 2, y: y - 2, width: PHOTO_W + 4, height: PHOTO_H + 4, borderColor: GOLD_DARK, borderWidth: 0.4 });
  page.drawImage(photo, { x, y, width: PHOTO_W, height: PHOTO_H });
}

function drawSignature(page: PDFPage, cert: CertificateDTO, s: SiteSettings, f: Fonts, a: Assets, verifyUrl: string) {
  const W = page.getWidth();
  const H = page.getHeight();
  const cx = W / 2;
  const maxW = 352; // text column between the two figures
  const academy = withoutBoutique(s.academyName);

  // ---- frame ----
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: IVORY });
  page.drawRectangle({ x: 12, y: 12, width: W - 24, height: H - 24, borderColor: GOLD, borderWidth: 1.4 });
  page.drawRectangle({ x: 17, y: 17, width: W - 34, height: H - 34, borderColor: GOLD, borderWidth: 0.45 });
  for (const [x, y, dx, dy] of [[17, 17, 1, 1], [W - 17, 17, -1, 1], [17, H - 17, 1, -1], [W - 17, H - 17, -1, -1]] as const) cornerFan(page, x, y, dx, dy, 62);

  // ---- security background ----
  rosette(page, cx, 300, 170, GOLD_DARK, 0.15);
  if (a.logo) {
    const w = 200;
    const sc = w / a.logo.width;
    page.drawImage(a.logo, { x: cx - w / 2, y: 300 - (a.logo.height * sc) / 2, width: w, height: a.logo.height * sc, opacity: 0.05 });
  }

  // ---- figures on sunrays ----
  sunrays(page, 142, 24, 150, 330);
  sunrays(page, W - 132, 24, 150, 330);
  drawFigure(page, a.gown, 142, 22, 404);
  drawFigure(page, a.calla, W - 132, 22, 424);

  // ---- top row: serial and society registration ----
  page.drawText(safe(`Sr. No. ${cert.certificateId}`), { x: 46, y: H - 36, size: 7.2, font: f.sansBold, color: INK });
  if (s.societyRegNumber) rightText(page, `Regd. No. ${s.societyRegNumber}`, W - 46, H - 36, f.sansBold, 7.2, INK);

  // ---- QR (top-left) and ISO badge (top-right) ----
  const qs = 48;
  const qx = 48;
  const qy = H - 118;
  page.drawRectangle({ x: qx - 3, y: qy - 3, width: qs + 6, height: qs + 6, color: C.white });
  page.drawImage(a.qr, { x: qx, y: qy, width: qs, height: qs });
  page.drawText("Scan to verify", { x: qx + qs + 8, y: qy + qs - 9, size: 7.2, font: f.sansBold, color: INK });
  page.drawText(safe(cert.certificateId), { x: qx + qs + 8, y: qy + qs - 20, size: 6.6, font: f.sans, color: INK });
  // With a student photo: the photo takes the top-right corner and the ISO badge moves to its left
  const isoX = a.photo ? W - 188 : W - 100;
  const isoY = a.photo ? H - 92 : H - 96;
  const isoR = a.photo ? 31 : 34;
  if (a.photo) photoFrame(page, a.photo, W - 96, H - 50);
  isoBadge(page, f, s, isoX, isoY, isoR);
  if (s.isoCertificateNumber) centerText(page, safe(`Cert. No. ${s.isoCertificateNumber}`), isoY - isoR - 12, f.sans, 5.6, MUTED, isoX);

  // ---- logo on a sunburst ----
  const ly = H - 66;
  let rays = "";
  for (let k = 0; k <= 30; k++) {
    const ang = Math.PI * (k / 30);
    const len = k % 2 ? 78 : 96;
    rays += poly(page, [[cx + 40 * Math.cos(ang), ly - 6 + 40 * Math.sin(ang) * 0.8], [cx + len * Math.cos(ang), ly - 6 + len * Math.sin(ang) * 0.55]]) + " ";
  }
  pathAbs(page, rays, { borderColor: GOLD, borderWidth: 0.55, borderOpacity: 0.85 });
  page.drawLine({ start: { x: cx - 100, y: ly - 7 }, end: { x: cx + 100, y: ly - 7 }, thickness: 0.6, color: GOLD });
  if (a.logo) {
    const sc = Math.min(86 / a.logo.width, 60 / a.logo.height);
    page.drawImage(a.logo, { x: cx - (a.logo.width * sc) / 2, y: ly - (a.logo.height * sc) / 2 + 4, width: a.logo.width * sc, height: a.logo.height * sc });
  } else {
    centerText(page, "S&S", ly - 4, f.display, 24, GOLD_DARK, cx);
  }

  // ---- heading ----
  fitCenter(page, academy.toUpperCase(), H - 128, f.display, 23, INK, cx, 470, 14);
  centerText(page, "FASHION DESIGNING INSTITUTE   •   PAONTA SAHIB (H.P.)", H - 145, f.sansBold, 6.8, GOLD_DARK, cx);

  centerText(page, "Certificate", H - 196, f.script, 54, GOLD_DARK, cx);
  centerText(page, certificateWording(cert.template).title, H - 220, f.display, 9.5, INK, cx);
  for (const dir of [-1, 1]) {
    page.drawLine({ start: { x: cx + dir * 64, y: H - 216 }, end: { x: cx + dir * 150, y: H - 216 }, thickness: 0.9, color: GOLD });
    page.drawLine({ start: { x: cx + dir * 64, y: H - 220 }, end: { x: cx + dir * 132, y: H - 220 }, thickness: 0.4, color: GOLD });
  }

  // ---- statement ----
  let y = H - 250;
  centerText(page, "This is to certify that", y, f.bodyItalic, 16, BODY, cx);
  y -= 38;
  const nw = fitCenter(page, cert.studentName.toUpperCase(), y, f.display, 26, INK, cx, maxW - 30, 14);
  page.drawLine({ start: { x: cx - Math.max(nw / 2 + 40, 120), y: y - 9 }, end: { x: cx + Math.max(nw / 2 + 40, 120), y: y - 9 }, thickness: 0.7, color: GOLD });
  y -= 29;
  const rel = relationSegs(cert, f, 14.5);
  if (rel.length) {
    rich(page, rel, y, cx, maxW);
    y -= 21;
  }
  centerText(page, certificateWording(cert.template).completed, y, f.bodyItalic, 14.5, BODY, cx);
  y -= 26;
  fitCenter(page, cert.courseName, y, f.body, 19, GOLD_DARK, cx, maxW + 20, 11);
  y -= 24;
  const tail = tailSegs(cert, f, 14.5);
  if (tail.length) {
    const cut = tail.findIndex((sg) => sg.t.includes("and has been awarded"));
    if (cut > 0) {
      // duration/session on one line, the grade on the next (as on the sample)
      rich(page, tail.slice(0, cut), y, cx, maxW);
      y -= 20;
      rich(page, [{ ...tail[cut]!, t: tail[cut]!.t.trimStart() }, ...tail.slice(cut + 1)], y, cx, maxW);
    } else {
      rich(page, tail, y, cx, maxW);
    }
  }

  // ---- footer ----
  centerText(page, safe(`Roll No. ${cert.enrollmentNumber}   •   Date of Issue: ${fmtDate(cert.issueDate)}`), 134, f.sansBold, 7.4, MUTED, cx);

  // ink stamp (uploaded stamp image if there is one)
  const sx = 336;
  const sy = 90;
  if (a.stamp) {
    const box = 82;
    const sc = Math.min(box / a.stamp.width, box / a.stamp.height);
    page.drawImage(a.stamp, { x: sx - (a.stamp.width * sc) / 2, y: sy - (a.stamp.height * sc) / 2, width: a.stamp.width * sc, height: a.stamp.height * sc, opacity: 0.9 });
  } else {
    inkStamp(page, sx, sy, f);
  }

  // signature
  const gx = 500;
  const gy = 82;
  page.drawLine({ start: { x: gx - 62, y: gy }, end: { x: gx + 62, y: gy }, thickness: 0.7, color: INK });
  centerText(page, "C E N T R E   D I R E C T O R", gy - 11, f.sansBold, 6.6, INK, gx);
  if (s.certificateSignatory) fitCenter(page, withoutBoutique(s.certificateSignatory), gy - 21, f.bodyItalic, 9.5, GOLD_DARK, gx, 150, 5);

  // foil seal, in front of the lily figure
  foilSeal(page, f, academy, 618, 112, 36);

  // credentials
  credentialLines(s).forEach((line, k) => fitCenter(page, line, 42 - k * 8.6, f.sans, 6.2, MUTED, cx, maxW + 10, 4.2));
}

export async function generateSignatureCertificatePdf(cert: CertificateDTO, settings: SiteSettings, verifyUrl: string, photoUrl?: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const academy = withoutBoutique(settings.academyName);
  doc.setTitle(`Certificate ${cert.certificateId}`);
  doc.setAuthor(academy);
  doc.setSubject(`${certificateWording(cert.template).subject} — ${cert.courseName}`);
  doc.setCreator(academy);
  const f = await embedFonts(doc);
  const [logo, stamp, qr, gown, calla, photo] = await Promise.all([
    tryEmbedImage(doc, settings.logoUrl || BRAND_LOGO),
    tryEmbedImage(doc, settings.stampUrl),
    qrImage(doc, verifyUrl),
    tryEmbedImage(doc, ART.gown),
    tryEmbedImage(doc, ART.calla),
    embedStudentPhoto(doc, photoUrl),
  ]);
  const page = doc.addPage([842, 595]);
  drawSignature(page, cert, settings, f, { logo, stamp, qr, gown: gown ?? undefined, calla: calla ?? undefined, photo: photo ?? undefined }, verifyUrl);
  if (cert.status === "Revoked") drawWatermark(page, "REVOKED", f.sansBold);
  return doc.save();
}
