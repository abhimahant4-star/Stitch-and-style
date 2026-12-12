import { BRAND_LOGO } from "@/lib/constants";
import "server-only";
import { credentialsLine, withoutBoutique } from "@/utils/format";
import { PDFDocument, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import type { MarksheetDTO, SiteSettings } from "@/types";
import { subjectPassed, PASS_PERCENTAGE } from "@/utils/grading";
import { C, centerText, drawLogo, drawSeal, fitSize, fmtDate, qrImage, safe, siteUrl, spaced, tryEmbedLogo } from "./shared";

export function marksheetVerifyUrl(marksheetId: string) {
  return `${siteUrl()}/marksheet?q=${encodeURIComponent(marksheetId)}`;
}

function text(page: PDFPage, t: string, x: number, y: number, font: PDFFont, size: number, color = C.charcoal) {
  page.drawText(safe(t), { x, y, size, font, color });
}

function rightText(page: PDFPage, t: string, xRight: number, y: number, font: PDFFont, size: number, color = C.charcoal) {
  const s = safe(t);
  page.drawText(s, { x: xRight - font.widthOfTextAtSize(s, size), y, size, font, color });
}

/** Generates a printable A4 portrait statement of marks. */
export async function generateMarksheetPdf(m: MarksheetDTO, settings: SiteSettings): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const academy = withoutBoutique(settings.academyName);
  doc.setTitle(`Marksheet ${m.marksheetId}`);
  doc.setAuthor(academy);
  doc.setCreator(academy);

  const page = doc.addPage([595.28, 841.89]);
  const { width: W, height: H } = page.getSize();
  const [serifBold, serifItalic, sans, sansBold] = await Promise.all([
    doc.embedFont(StandardFonts.TimesRomanBold),
    doc.embedFont(StandardFonts.TimesRomanItalic),
    doc.embedFont(StandardFonts.Helvetica),
    doc.embedFont(StandardFonts.HelveticaBold),
  ]);
  const [logo, stamp, qr] = await Promise.all([
    tryEmbedLogo(doc, settings.logoUrl || BRAND_LOGO),
    tryEmbedLogo(doc, settings.stampUrl),
    qrImage(doc, marksheetVerifyUrl(m.marksheetId)),
  ]);

  const M = 40; // margin
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: C.white });
  page.drawRectangle({ x: 16, y: 16, width: W - 32, height: H - 32, borderColor: C.burgundy, borderWidth: 2 });
  page.drawRectangle({ x: 21, y: 21, width: W - 42, height: H - 42, borderColor: C.gold, borderWidth: 0.6 });

  // ---- Header ----
  page.drawRectangle({ x: 21, y: H - 128, width: W - 42, height: 107, color: C.ivory });
  drawLogo(page, logo, M + 30, H - 74, 28, serifBold);
  const nameSize = fitSize(academy.toUpperCase(), serifBold, 18, W - 2 * M - 90);
  text(page, academy.toUpperCase(), M + 72, H - 58, serifBold, nameSize, C.burgundy);
  if (settings.tagline) text(page, settings.tagline, M + 72, H - 74, serifItalic, 10, C.muted);
  const maxW = W - M - (M + 72);
  const headerLines = [
    settings.address,
    [settings.phone, settings.altPhone, settings.email].filter(Boolean).join("  |  "),
    // Firm registration + society registration on one line, ISO / Udyam / GSTIN on the next,
    // so neither has to shrink to an unreadable size.
    [settings.registration, settings.societyRegNumber && `Society Reg. No. ${settings.societyRegNumber}`].filter(Boolean).join("  |  "),
    credentialsLine({ ...settings, societyRegNumber: undefined }, "  |  "),
  ].filter(Boolean) as string[];
  headerLines.forEach((line, i) => text(page, line, M + 72, H - 88 - i * 10, sans, fitSize(line, sans, 7.5, maxW, 5.5), C.muted));

  page.drawLine({ start: { x: 21, y: H - 128 }, end: { x: W - 21, y: H - 128 }, thickness: 1, color: C.gold });
  centerText(page, spaced("STATEMENT OF MARKS"), H - 156, sansBold, 14, C.burgundyDark);
  centerText(page, m.examinationName, H - 174, serifItalic, 12, C.muted);

  // ---- Student details ----
  let y = H - 206;
  const colW = (W - 2 * M) / 2;
  const rows: [string, string][] = [
    ["Student Name", m.studentName],
    ["Roll No.", m.enrollmentNumber],
    ["Father's Name", m.fatherName || "—"],
    ["Marksheet ID", m.marksheetId],
    ["Course", m.courseName],
    ["Examination Date", fmtDate(m.examinationDate)],
  ];
  page.drawRectangle({ x: M, y: y - 70, width: W - 2 * M, height: 82, borderColor: C.line, borderWidth: 0.8 });
  rows.forEach(([label, value], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = M + 12 + col * colW;
    const ry = y - row * 25;
    text(page, label.toUpperCase(), x, ry, sans, 6.8, C.goldDark);
    const vs = fitSize(value, sansBold, 10, colW - 24, 7);
    text(page, value, x, ry - 11, sansBold, vs, C.charcoal);
  });

  // ---- Marks table ----
  y -= 100;
  const cols = [
    { label: "S.No", x: M, w: 40, align: "center" },
    { label: "Subject", x: M + 40, w: 235, align: "left" },
    { label: "Max Marks", x: M + 275, w: 75, align: "center" },
    { label: "Obtained", x: M + 350, w: 75, align: "center" },
    { label: "Status", x: M + 425, w: W - 2 * M - 425, align: "center" },
  ] as const;
  // Rows shrink as subjects are added (the form allows 30), so the table, summary boxes and grading
  // note always end above the QR code, stamp and signature.
  const TABLE_SPACE = 298;
  const rowH = Math.min(22, TABLE_SPACE / (m.subjects.length + 1 + 7 / 22));
  const pad = (rowH * 7) / 22;
  const cell = Math.min(9.5, rowH * 0.75);
  const head = Math.min(8, cell);
  page.drawRectangle({ x: M, y: y - pad, width: W - 2 * M, height: rowH, color: C.burgundy });
  for (const c of cols) {
    if (c.align === "left") text(page, c.label.toUpperCase(), c.x + 8, y, sansBold, head, C.white);
    else centerText(page, c.label.toUpperCase(), y, sansBold, head, C.white, c.x + c.w / 2);
  }
  y -= rowH;
  m.subjects.forEach((s, i) => {
    if (i % 2 === 0) page.drawRectangle({ x: M, y: y - pad, width: W - 2 * M, height: rowH, color: C.ivory });
    const passed = subjectPassed(s);
    centerText(page, String(i + 1), y, sans, cell, C.charcoal, cols[0].x + cols[0].w / 2);
    text(page, s.name, cols[1].x + 8, y, sans, fitSize(s.name, sans, cell, cols[1].w - 16, 4.5));
    centerText(page, String(s.maxMarks), y, sans, cell, C.charcoal, cols[2].x + cols[2].w / 2);
    centerText(page, String(s.obtainedMarks), y, sansBold, cell, C.charcoal, cols[3].x + cols[3].w / 2);
    centerText(page, passed ? "Pass" : "Fail", y, sansBold, Math.min(9, cell), passed ? C.green : C.red, cols[4].x + cols[4].w / 2);
    y -= rowH;
  });
  // Totals row
  page.drawRectangle({ x: M, y: y - pad, width: W - 2 * M, height: rowH, color: C.burgundyDark });
  text(page, "TOTAL", cols[1].x + 8, y, sansBold, Math.min(9, cell), C.white);
  centerText(page, String(m.totalMaxMarks), y, sansBold, cell, C.white, cols[2].x + cols[2].w / 2);
  centerText(page, String(m.totalObtainedMarks), y, sansBold, cell, C.gold, cols[3].x + cols[3].w / 2);
  const tableBottom = y - pad;
  const tableTop = H - 306 - pad + rowH;
  page.drawRectangle({ x: M, y: tableBottom, width: W - 2 * M, height: tableTop - tableBottom, borderColor: C.line, borderWidth: 0.8 });

  // ---- Summary boxes ----
  y = tableBottom - 70;
  const boxes: [string, string, typeof C.charcoal][] = [
    ["Total Marks", `${m.totalObtainedMarks} / ${m.totalMaxMarks}`, C.charcoal],
    ["Percentage", `${m.percentage.toFixed(2)}%`, C.charcoal],
    ["Grade", m.grade, C.burgundy],
    ["Result", m.result.toUpperCase(), m.result === "Pass" ? C.green : C.red],
  ];
  const bw = (W - 2 * M - 30) / 4;
  boxes.forEach(([label, value, color], i) => {
    const bx = M + i * (bw + 10);
    page.drawRectangle({ x: bx, y, width: bw, height: 52, borderColor: C.gold, borderWidth: 0.8, color: C.ivory });
    centerText(page, label.toUpperCase(), y + 34, sans, 7, C.goldDark, bx + bw / 2);
    centerText(page, value, y + 13, sansBold, fitSize(value, sansBold, 15, bw - 12, 8), color, bx + bw / 2);
  });

  // Grade scale note
  y -= 22;
  text(
    page,
    `Grading: A+ (90%+), A (80-89), B+ (70-79), B (60-69), C (50-59), D (${PASS_PERCENTAGE}-49), F (below ${PASS_PERCENTAGE}). Minimum ${PASS_PERCENTAGE}% required in each subject to pass.`,
    M,
    y,
    sans,
    7,
    C.muted,
  );

  // ---- Footer ----
  const fy = 60;
  page.drawImage(qr, { x: M, y: fy, width: 66, height: 66 });
  text(page, `Issue Date: ${fmtDate(m.issueDate)}`, M + 76, fy + 50, sansBold, 8.5);
  text(page, "Verify this marksheet online:", M + 76, fy + 34, sans, 7.5, C.muted);
  // Two lines, so the address never runs under the stamp
  text(page, siteUrl(), M + 76, fy + 23, sans, 6.8, C.burgundy);
  text(page, marksheetVerifyUrl(m.marksheetId).slice(siteUrl().length), M + 76, fy + 14, sans, 6.8, C.burgundy);

  drawSeal(page, W / 2 + 40, fy + 40, serifBold, sansBold, stamp);

  page.drawLine({ start: { x: W - M - 140, y: fy + 30 }, end: { x: W - M, y: fy + 30 }, thickness: 0.7, color: C.charcoal });
  centerText(page, "Controller of Examinations", fy + 17, sansBold, 8.5, C.charcoal, W - M - 70);
  rightText(page, "This is a computer-generated document.", W - M, fy - 14, sans, 6.5, C.muted);

  return doc.save();
}
