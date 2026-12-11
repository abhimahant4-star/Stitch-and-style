import type { PublicCertificate } from "@/types";
import { BRAND_LOGO } from "@/lib/constants";
import { certificateWording, formatDate, withoutBoutique } from "@/utils/format";
import type { CertCredentials } from "./CertificatePreview";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/cinzel/latin-700.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";

/**
 * Web preview of the "Signature" certificate, drawn on the same 842×595 canvas as the PDF
 * (services/pdf/certificate-signature.ts). The guardian's name is only partly shown here; the QR
 * code is only on the PDF.
 */

const GOLD = "#c9a66b";
const GOLD_DARK = "#947040";
const INK = "#1a1a29";
const BODY = "#1f1a1c";
const MUTED = "#5c5457";
const BLUE = "#214d9e";
const SEAL = "#2a4da8";

const SANS = { fontFamily: "Helvetica, Arial, sans-serif" };
const CINZEL = { fontFamily: "'Cinzel', 'Times New Roman', serif" };
const CORMORANT = { fontFamily: "'Cormorant Garamond', 'Times New Roman', serif" };
const SCRIPT = { fontFamily: "'Great Vibes', cursive" };

/** Shrinks a font size so `text` (average glyph width `k` × size) fits in maxW. */
const fit = (text: string, size: number, maxW: number, k: number, min = 6) => Math.max(min, Math.min(size, maxW / Math.max(1, text.length * k)));

function rays(cx: number, cy: number, r0: number, r1: number, n: number, sx: number, sy: number) {
  let d = "";
  for (let k = 1; k < n; k++) {
    const a = Math.PI * (k / n);
    d += `M ${cx + r0 * Math.cos(a)} ${cy - r0 * Math.sin(a)} L ${cx + r1 * sx * Math.cos(a)} ${cy - r1 * sy * Math.sin(a)} `;
  }
  return d;
}

function fan(x: number, y: number, dx: number, dy: number, R: number) {
  let d = "";
  for (const r of [R * 0.34, R * 0.62]) d += `M ${x + dx * r} ${y} A ${r} ${r} 0 0 ${dx * dy > 0 ? 1 : 0} ${x} ${y + dy * r} `;
  for (let k = 0; k <= 12; k++) {
    const a = (k / 12) * (Math.PI / 2);
    const len = k % 2 ? R * 0.8 : R;
    d += `M ${x + dx * R * 0.12 * Math.cos(a)} ${y + dy * R * 0.12 * Math.sin(a)} L ${x + dx * len * Math.cos(a)} ${y + dy * len * Math.sin(a)} `;
  }
  return d;
}

function scallop(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const rr = i % 2 ? r * 0.93 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

export function SignaturePreview({ cert, academyName, creds }: { cert: PublicCertificate; academyName: string; creds: CertCredentials }) {
  const academy = withoutBoutique(academyName);
  const wording = certificateWording(cert.template);
  const cx = 421;
  const maxW = 352;
  const date = formatDate(cert.issueDate, { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
  const name = cert.studentName.toUpperCase();
  const rel = cert.relation ?? "Son/Daughter";

  // statement lines, top to bottom (same spacing as the PDF)
  let y = 250;
  const yIntro = y;
  y += 38;
  const yName = y;
  y += 29;
  const yRel = cert.guardianMasked ? y : null;
  if (cert.guardianMasked) y += 21;
  const yDone = y;
  y += 26;
  const yCourse = y;
  y += 24;
  const yTail1 = y;
  const yTail2 = y + 20;

  const iso = creds.isoStandard
    ? `${creds.isoStandard} Certified${creds.isoCertificateNumber ? ` (Cert. No. ${creds.isoCertificateNumber}${creds.isoValidUntil ? `, valid until ${creds.isoValidUntil}` : ""})` : ""}`
    : "";
  const credLines = [
    [iso, creds.societyRegNumber && `Society Regd. No. ${creds.societyRegNumber}`].filter(Boolean).join("   •   "),
    [creds.udyamNumber && `Udyam Reg. No. ${creds.udyamNumber}`, creds.gstin && `GSTIN ${creds.gstin}`].filter(Boolean).join("   •   "),
    creds.registration ?? "",
  ].filter(Boolean);
  const [isoName, ...isoRest] = (creds.isoStandard ?? "").trim().split(/\s+/);
  const stampText = "STITCH & STYLE * PAONTA SAHIB * ";
  const nameSize = fit(name, 26, maxW - 30, 0.78, 14);
  const ruleHalf = Math.max((name.length * nameSize * 0.78) / 2 + 40, 120);

  return (
    <div className="w-full">
      <svg viewBox="0 0 842 595" className="h-auto w-full shadow-[0_30px_70px_-35px_rgba(63,19,32,0.55)]" role="img" aria-label={`Certificate for ${cert.studentName}`}>
        <defs>
          <path id="sig-stamp-ring" d="M 336 505 m -28.2 0 a 28.2 28.2 0 1 1 56.4 0 a 28.2 28.2 0 1 1 -56.4 0" />
          <path id="sig-seal-top" d="M 594.6 483 a 23.4 23.4 0 1 1 46.8 0" />
          <path id="sig-seal-bottom" d="M 589.6 483 a 28.4 28.4 0 0 0 56.8 0" />
        </defs>

        {/* Frame */}
        <rect width="842" height="595" fill="#fefbf5" />
        <rect x="12" y="12" width="818" height="571" fill="none" stroke={GOLD} strokeWidth="1.4" />
        <rect x="17" y="17" width="808" height="561" fill="none" stroke={GOLD} strokeWidth="0.45" />
        <path d={[fan(17, 17, 1, 1, 62), fan(825, 17, -1, 1, 62), fan(17, 578, 1, -1, 62), fan(825, 578, -1, -1, 62)].join(" ")} fill="none" stroke={GOLD} strokeWidth="0.55" />

        {/* Watermark */}
        <g opacity="0.12" fill="none" stroke={GOLD_DARK} strokeWidth="0.4">
          {Array.from({ length: 36 }, (_, i) => (
            <ellipse key={i} cx={cx + 93.5 * Math.cos((i / 36) * Math.PI * 2)} cy={295 + 93.5 * Math.sin((i / 36) * Math.PI * 2)} rx="76.5" ry="27" transform={`rotate(${(i / 36) * 360} ${cx + 93.5 * Math.cos((i / 36) * Math.PI * 2)} ${295 + 93.5 * Math.sin((i / 36) * Math.PI * 2)})`} />
          ))}
          <circle cx={cx} cy="295" r="178" />
        </g>
        <image href={BRAND_LOGO} x={cx - 100} y="245" width="200" height="100" opacity="0.05" preserveAspectRatio="xMidYMid meet" />

        {/* Figures on sunrays */}
        <path d={rays(142, 571, 16, 1, 20, 150, 330) + rays(710, 571, 16, 1, 20, 150, 330)} fill="none" stroke={GOLD} strokeWidth="0.5" opacity="0.45" />
        <image href="/images/certificate-art/gown-black-gold.png" x="15.2" y="169" width="253.6" height="404" />
        <image href="/images/certificate-art/gown-calla-lily.png" x="609.3" y="149" width="201.4" height="424" />

        {/* Top row */}
        <text x="46" y="36" fontSize="7.2" fontWeight="bold" fill={INK} style={SANS}>Sr. No. {cert.certificateId}</text>
        {creds.societyRegNumber && (
          <text x="796" y="36" textAnchor="end" fontSize="7.2" fontWeight="bold" fill={INK} style={SANS}>Regd. No. {creds.societyRegNumber}</text>
        )}

        {/* Verification block (the QR code itself is on the PDF) */}
        <g style={SANS}>
          <rect x="45" y="74" width="54" height="54" fill="#fff" stroke={GOLD} strokeWidth="0.6" />
          <text x="72" y="98" textAnchor="middle" fontSize="6" fontWeight="bold" fill={GOLD_DARK}>VERIFIED</text>
          <path d="M 63 106 l 6 6 l 12 -13" fill="none" stroke="#227346" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <text x="104" y="86" fontSize="7.2" fontWeight="bold" fill={INK}>Certificate No.</text>
          <text x="104" y="97" fontSize="6.6" fill={INK}>{cert.certificateId}</text>
        </g>

        {/* ISO badge */}
        {creds.isoStandard && (
          <g style={SANS} textAnchor="middle">
            <circle cx="742" cy="96" r="34" fill="#fafcff" stroke={BLUE} strokeWidth="2.2" />
            <circle cx="742" cy="96" r="29" fill="none" stroke={BLUE} strokeWidth="0.6" />
            <rect x={742 - 24.5} y={96 - 15} width="49" height="17.7" fill={BLUE} />
            <text x="742" y="94.6" fontSize="13.6" fill="#fff" style={CINZEL} fontWeight="bold">{isoName}</text>
            {isoRest.length > 0 && <text x="742" y="107" fontSize="7.1" fontWeight="bold" fill={BLUE}>{isoRest.join(" ")}</text>}
            <text x="742" y="115" fontSize="5.1" fontWeight="bold" fill={BLUE}>CERTIFIED</text>
            {creds.isoCertificateNumber && <text x="742" y="142" fontSize="5.6" fill={MUTED}>Cert. No. {creds.isoCertificateNumber}</text>}
          </g>
        )}

        {/* Logo on a sunburst */}
        <path d={rays(cx, 72, 40, 1, 30, 96, 52.8)} fill="none" stroke={GOLD} strokeWidth="0.55" opacity="0.85" />
        <line x1={cx - 100} x2={cx + 100} y1="73" y2="73" stroke={GOLD} strokeWidth="0.6" />
        <image href={BRAND_LOGO} x={cx - 43} y="31" width="86" height="60" preserveAspectRatio="xMidYMid meet" />

        {/* Heading */}
        <text x={cx} y="128" textAnchor="middle" fontSize={fit(academy, 23, 470, 0.86, 14)} fontWeight="bold" fill={INK} style={CINZEL}>{academy.toUpperCase()}</text>
        <text x={cx} y="150" textAnchor="middle" fontSize="6.8" fontWeight="bold" fill={GOLD_DARK} style={SANS}>FASHION DESIGNING INSTITUTE   •   PAONTA SAHIB (H.P.)</text>
        <text x={cx} y="196" textAnchor="middle" fontSize="54" fill={GOLD_DARK} style={SCRIPT}>Certificate</text>
        <text x={cx} y="220" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={INK} style={CINZEL}>{wording.title}</text>
        <g stroke={GOLD}>
          <line x1={cx - 150} x2={cx - 64} y1="216" y2="216" strokeWidth="0.9" />
          <line x1={cx + 64} x2={cx + 150} y1="216" y2="216" strokeWidth="0.9" />
          <line x1={cx - 132} x2={cx - 64} y1="220" y2="220" strokeWidth="0.4" />
          <line x1={cx + 64} x2={cx + 132} y1="220" y2="220" strokeWidth="0.4" />
        </g>

        {/* Statement */}
        <g textAnchor="middle" style={CORMORANT} fontWeight="600">
          <text x={cx} y={yIntro} fontSize="16" fontStyle="italic" fill={BODY}>This is to certify that</text>
          <text x={cx} y={yName} fontSize={nameSize} fontWeight="bold" fill={INK} style={CINZEL}>{name}</text>
          <line x1={cx - ruleHalf} x2={cx + ruleHalf} y1={yName + 9} y2={yName + 9} stroke={GOLD} strokeWidth="0.7" />
          {yRel !== null && (
            <text x={cx} y={yRel} fontSize="14.5" fontStyle="italic" fill={BODY}>
              {rel} of Mr. <tspan fontStyle="normal" fontWeight="bold" fontSize="13" fill={INK} style={{ fontFamily: "Times New Roman, serif" }}>{cert.guardianMasked}</tspan>
            </text>
          )}
          <text x={cx} y={yDone} fontSize="14.5" fontStyle="italic" fill={BODY}>{wording.completed}</text>
          <text x={cx} y={yCourse} fontSize={fit(cert.courseName, 19, maxW + 20, 0.44, 11)} fill={GOLD_DARK}>{cert.courseName}</text>
          {(cert.duration || cert.session) && (
            <text x={cx} y={yTail1} fontSize="14.5" fontStyle="italic" fill={BODY}>
              {cert.duration && (
                <>
                  of <tspan fontStyle="normal" fontWeight="bold" fontSize="13" fill={INK} style={{ fontFamily: "Times New Roman, serif" }}>{cert.duration.toUpperCase()}</tspan> duration{" "}
                </>
              )}
              {cert.session && (
                <>
                  during the session <tspan fontStyle="normal" fontWeight="bold" fontSize="13" fill={INK} style={{ fontFamily: "Times New Roman, serif" }}>{cert.session}</tspan>
                </>
              )}
            </text>
          )}
          {cert.grade && (
            <text x={cx} y={cert.duration || cert.session ? yTail2 : yTail1} fontSize="14.5" fontStyle="italic" fill={BODY}>
              and has been awarded Grade <tspan fontStyle="normal" fontWeight="bold" fontSize="13" fill={INK} style={{ fontFamily: "Times New Roman, serif" }}>{cert.grade}</tspan>.
            </text>
          )}
        </g>

        {/* Footer */}
        <text x={cx} y="461" textAnchor="middle" fontSize="7.4" fontWeight="bold" fill={MUTED} style={SANS}>
          Roll No. {cert.enrollmentNumber}   •   Date of Issue: {date}
        </text>

        <g opacity="0.82" fill="none" stroke={SEAL}>
          <circle cx="336" cy="505" r="38" strokeWidth="2.6" />
          <circle cx="336" cy="505" r="24" strokeWidth="1.2" />
        </g>
        <text fontSize="7.4" fontWeight="bold" fill={SEAL} opacity="0.82" style={SANS}>
          <textPath href="#sig-stamp-ring" startOffset="0" textLength="174">{stampText}</textPath>
        </text>
        <text x="336" y="511" textAnchor="middle" fontSize="18" fontWeight="bold" fill={SEAL} opacity="0.82" style={{ fontFamily: "Times New Roman, serif" }}>S&amp;S</text>

        <line x1="438" x2="562" y1="513" y2="513" stroke={INK} strokeWidth="0.7" />
        <text x="500" y="524" textAnchor="middle" fontSize="6.6" fontWeight="bold" letterSpacing="1.6" fill={INK} style={SANS}>CENTRE DIRECTOR</text>
        {creds.certificateSignatory && (
          <text x="500" y="534" textAnchor="middle" fontSize={fit(withoutBoutique(creds.certificateSignatory), 9.5, 150, 0.42, 5)} fontStyle="italic" fontWeight="600" fill={GOLD_DARK} style={CORMORANT}>
            {withoutBoutique(creds.certificateSignatory)}
          </text>
        )}

        {/* Gold foil seal */}
        <g stroke={GOLD_DARK} strokeWidth="0.6">
          <polygon points="621.5,501 639.5,501 652.5,537 643.5,529 634.5,537" fill={GOLD} />
          <polygon points="596.5,501 614.5,501 602.5,537 593.5,529 584.5,537" fill={GOLD} />
          <polygon points={scallop(618, 483, 36)} fill={GOLD} />
          <circle cx="618" cy="483" r="31" fill="#edd494" strokeWidth="0.9" />
          <circle cx="618" cy="483" r="20.9" fill="#f2deA6" />
        </g>
        <g fill={GOLD_DARK} fontWeight="bold" style={SANS}>
          <text fontSize="4.4">
            <textPath href="#sig-seal-top" startOffset="50%" textAnchor="middle">{academy.toUpperCase()}</textPath>
          </text>
          <text fontSize="5.4" letterSpacing="0.8">
            <textPath href="#sig-seal-bottom" startOffset="50%" textAnchor="middle">EXCELLENCE</textPath>
          </text>
          <text x="618" y="488" textAnchor="middle" fontSize="12.2" style={CINZEL}>S&amp;S</text>
        </g>

        {/* Credentials */}
        <g textAnchor="middle" fill={MUTED} style={SANS}>
          {credLines.map((line, k) => (
            <text key={k} x={cx} y={553 + k * 8.6} fontSize={fit(line, 6.2, maxW + 10, 0.5, 4.2)}>{line}</text>
          ))}
        </g>

        {cert.status === "Revoked" && (
          <text x="421" y="330" textAnchor="middle" fontSize="110" fontWeight="bold" fill="#dc2626" opacity="0.35" transform="rotate(-25 421 300)" style={SANS}>
            REVOKED
          </text>
        )}
      </svg>
    </div>
  );
}
