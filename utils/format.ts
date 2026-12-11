export function formatDate(value?: string | Date | null, opts?: Intl.DateTimeFormatOptions) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", opts ?? { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

/** yyyy-mm-dd for <input type="date"> */
export function toDateInput(value?: string | Date | null) {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function whatsappLink(number: string, text?: string) {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/**
 * The academy's name as printed on certificates: "Stitch and Style Academy" — without the
 * "and Boutique" that the website uses. Also applied to the signatory line.
 */
export function withoutBoutique(text: string) {
  return text.replace(/\s+(?:and|&)\s+Boutique\b/gi, "").trim() || text;
}

/** The words that differ between the course/training certificate and the internship certificate. */
/** "Son" for male students, "Daughter" for female; undefined when the gender is not recorded. */
export function relationForGender(gender?: string): "Son" | "Daughter" | undefined {
  return gender === "Male" ? "Son" : gender === "Female" ? "Daughter" : undefined;
}

/** The certificate prints "of Mr. <name>", so drop a title typed into the name (Sh., Shri, Mr., S/O …). */
export function guardianForPrint(name?: string) {
  return (name ?? "")
    .trim()
    .replace(/^((mr|sh|shri|sri|late|s\/o|d\/o|w\/o)\.?\s+|(mr|sh)\.\s*)+/i, "")
    .trim();
}

/**
 * Wording of the certificate statement, as the client approved it:
 *   course/training — "has successfully completed the" / <course name>
 *   internship      — "has successfully completed an" / "internship"
 * No sub-title under "Certificate" for either type.
 */
export function certificateWording(template?: string, courseName = "") {
  return template === "Internship"
    ? { completed: "has successfully completed an", highlight: "internship", subject: "Certificate of Internship" }
    : { completed: "has successfully completed the", highlight: courseName, subject: "Certificate of Training" };
}

/** One-line list of the institute's credentials (ISO, Udyam, GSTIN) for footers and documents. */
export function credentialsLine(s: { isoStandard?: string; isoCertificateNumber?: string; udyamNumber?: string; societyRegNumber?: string; gstin?: string }, sep = "  •  ") {
  return [
    s.isoStandard && `${s.isoStandard} Certified${s.isoCertificateNumber ? ` (Cert. No. ${s.isoCertificateNumber})` : ""}`,
    s.societyRegNumber && `Society Reg. No. ${s.societyRegNumber}`,
    s.udyamNumber && `Udyam Reg. No. ${s.udyamNumber}`,
    s.gstin && `GSTIN ${s.gstin}`,
  ]
    .filter(Boolean)
    .join(sep);
}
