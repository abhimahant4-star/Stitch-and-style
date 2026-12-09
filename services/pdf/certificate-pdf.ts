import "server-only";
import { BRAND_LOGO } from "@/lib/constants";
import { PDFDocument, StandardFonts } from "pdf-lib";
import type { CertificateDTO, SiteSettings } from "@/types";
import {
  C,
  centerText,
  drawLogo,
  drawSeal,
  drawWatermark,
  fitSize,
  fmtDate,
  qrImage,
  safe,
  siteUrl,
  spaced,
  tryEmbedLogo,
} from "./shared";
import { drawInstituteCertificate, embedInstituteFonts } from "./certificate-institute";
import { generateSignatureCertificatePdf } from "./certificate-signature";
import { credentialsLine } from "@/utils/format";

export function certificateVerifyUrl(certificateId: string) {
  return `${siteUrl()}/certificate?id=${encodeURIComponent(certificateId)}`;
}

/** Generates an A4 landscape certificate. Revoked certificates get a REVOKED watermark. */
export async function generateCertificatePdf(cert: CertificateDTO, settings: SiteSettings): Promise<Uint8Array> {
  if (cert.template === "Signature") return generateSignatureCertificatePdf(cert, settings, certificateVerifyUrl(cert.certificateId));

  const doc = await PDFDocument.create();
  doc.setTitle(`Certificate ${cert.certificateId}`);
  doc.setAuthor(settings.academyName);
  doc.setSubject(`Certificate of Completion — ${cert.courseName}`);
  doc.setCreator(settings.academyName);

  const page = doc.addPage([842, 595]);
  const { width: W, height: H } = page.getSize();

  const [serifBold, serifItalic, serifBoldItalic, serif, sans, sansBold] = await Promise.all([
    doc.embedFont(StandardFonts.TimesRomanBold),
    doc.embedFont(StandardFonts.TimesRomanItalic),
    doc.embedFont(StandardFonts.TimesRomanBoldItalic),
    doc.embedFont(StandardFonts.TimesRoman),
    doc.embedFont(StandardFonts.Helvetica),
    doc.embedFont(StandardFonts.HelveticaBold),
  ]);
  const [logo, stamp, qr] = await Promise.all([
    tryEmbedLogo(doc, settings.logoUrl || BRAND_LOGO),
    tryEmbedLogo(doc, settings.stampUrl),
    qrImage(doc, certificateVerifyUrl(cert.certificateId)),
  ]);

  if (cert.template === "Institute") {
    const extra = await embedInstituteFonts(doc);
    drawInstituteCertificate(page, cert, settings, { serif, serifBold, serifItalic, serifBoldItalic, sans, sansBold, ...extra }, { logo, stamp, qr }, certificateVerifyUrl(cert.certificateId));
    if (cert.status === "Revoked") drawWatermark(page, "REVOKED", sansBold);
    return doc.save();
  }

  const modern = cert.template === "Modern";

  // ---- Background & frame ----
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: modern ? C.white : C.ivory });
  if (modern) {
    page.drawRectangle({ x: 0, y: 0, width: 26, height: H, color: C.burgundy });
    page.drawRectangle({ x: 26, y: 0, width: 4, height: H, color: C.gold });
    page.drawRectangle({ x: 50, y: 30, width: W - 80, height: H - 60, borderColor: C.line, borderWidth: 1 });
  } else {
    page.drawRectangle({ x: 18, y: 18, width: W - 36, height: H - 36, borderColor: C.burgundy, borderWidth: 6 });
    page.drawRectangle({ x: 30, y: 30, width: W - 60, height: H - 60, borderColor: C.gold, borderWidth: 1.2 });
    page.drawRectangle({ x: 35, y: 35, width: W - 70, height: H - 70, borderColor: C.gold, borderWidth: 0.4 });
    for (const [x, y] of [
      [30, 30],
      [W - 30, 30],
      [30, H - 30],
      [W - 30, H - 30],
    ] as const) {
      page.drawSquare({ x: x - 6, y: y - 6, size: 12, color: C.gold });
      page.drawSquare({ x: x - 3, y: y - 3, size: 6, color: C.burgundy });
    }
  }

  const cx = modern ? (W + 30) / 2 : W / 2;
  const contentWidth = modern ? W - 160 : W - 140;

  // ---- Header ----
  drawLogo(page, logo, cx, H - 88, 26, serifBold);
  const nameSize = fitSize(settings.academyName, serifBold, 24, contentWidth);
  centerText(page, settings.academyName.toUpperCase(), H - 138, serifBold, nameSize, C.burgundy, cx);
  if (settings.tagline) centerText(page, settings.tagline, H - 154, serifItalic, 11, C.muted, cx);

  // ---- Title ----
  centerText(page, spaced("CERTIFICATE"), H - 200, sansBold, 22, C.burgundyDark, cx);
  centerText(page, spaced("OF COMPLETION"), H - 220, sans, 10, C.goldDark, cx);
  page.drawLine({ start: { x: cx - 70, y: H - 232 }, end: { x: cx + 70, y: H - 232 }, thickness: 0.8, color: C.gold });

  // ---- Body ----
  centerText(page, "This is to proudly certify that", H - 262, serifItalic, 14, C.muted, cx);
  const studentSize = fitSize(cert.studentName, serifBoldItalic, 38, contentWidth - 40, 18);
  centerText(page, cert.studentName, H - 305, serifBoldItalic, studentSize, C.burgundy, cx);
  const nameW = serifBoldItalic.widthOfTextAtSize(safe(cert.studentName), studentSize);
  page.drawLine({
    start: { x: cx - nameW / 2 - 30, y: H - 315 },
    end: { x: cx + nameW / 2 + 30, y: H - 315 },
    thickness: 0.8,
    color: C.gold,
  });

  centerText(page, "has successfully completed the course of study in", H - 340, serifItalic, 13, C.muted, cx);
  const courseSize = fitSize(cert.courseName, serifBold, 22, contentWidth - 40, 12);
  centerText(page, cert.courseName, H - 368, serifBold, courseSize, C.charcoal, cx);

  const details = [
    `Roll No. ${cert.enrollmentNumber}`,
    `Completed on ${fmtDate(cert.completionDate)}`,
    ...(cert.grade ? [`Grade ${cert.grade}`] : []),
  ].join("   •   ");
  centerText(page, details, H - 392, serif, 11.5, C.muted, cx);

  // ---- Footer: QR / Seal / Signature ----
  const baseY = 62;
  const leftX = modern ? 78 : 62;
  page.drawImage(qr, { x: leftX, y: baseY, width: 74, height: 74 });
  page.drawText(safe(`Certificate ID: ${cert.certificateId}`), { x: leftX + 84, y: baseY + 56, size: 9.5, font: sansBold, color: C.charcoal });
  page.drawText(safe(`Issued on: ${fmtDate(cert.issueDate)}`), { x: leftX + 84, y: baseY + 42, size: 9, font: sans, color: C.muted });
  page.drawText("Scan the QR code or visit", { x: leftX + 84, y: baseY + 22, size: 7.5, font: sans, color: C.muted });
  page.drawText(safe(certificateVerifyUrl(cert.certificateId)), { x: leftX + 84, y: baseY + 12, size: 7, font: sans, color: C.burgundy });

  drawSeal(page, cx, baseY + 40, serifBold, sansBold, stamp);

  const sigX = W - (modern ? 230 : 240);
  page.drawLine({ start: { x: sigX, y: baseY + 30 }, end: { x: sigX + 170, y: baseY + 30 }, thickness: 0.7, color: C.charcoal });
  centerText(page, "Authorized Signatory", baseY + 16, sansBold, 9, C.charcoal, sigX + 85);
  if (settings.certificateSignatory) {
    centerText(page, settings.certificateSignatory, baseY + 4, sans, 8, C.muted, sigX + 85);
  }

  const regLine = [settings.registration, credentialsLine(settings, "   •   ")].filter(Boolean).join("   •   ");
  if (regLine) centerText(page, regLine, 43, sans, fitSize(regLine, sans, 6.5, contentWidth + 40, 4.5), C.muted, cx);

  if (cert.status === "Revoked") drawWatermark(page, "REVOKED", sansBold);

  return doc.save();
}
