import type { PublicCertificate } from "@/types";
import { BRAND_LOGO } from "@/lib/constants";
import { ART_HEIGHT, FASHION_ART } from "@/lib/certificate-art";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/kalam/latin-700.css";
import { credentialsLine, formatDate } from "@/utils/format";
import type { SiteSettings } from "@/types";

/** Public registration details printed on the certificate. */
export type CertCredentials = Pick<SiteSettings, "isoStandard" | "isoCertificateNumber" | "isoValidUntil" | "societyRegNumber" | "udyamNumber" | "gstin" | "registration" | "certificateSignatory">;
import { cn } from "@/utils/cn";
import { SignaturePreview } from "./SignaturePreview";

/** Visual preview of the certificate (the downloadable PDF uses the same layout). */
export function CertificatePreview({ cert, academyName, tagline, credentials = {} }: { cert: PublicCertificate; academyName: string; tagline?: string; credentials?: CertCredentials }) {
  if (cert.template === "Signature") return <SignaturePreview cert={cert} academyName={academyName} creds={credentials} />;
  if (cert.template === "Institute") return <InstitutePreview cert={cert} creds={credentials} />;
  const modern = cert.template === "Modern";
  return (
    <div className="@container w-full">
      <div
        className={cn(
          "relative mx-auto aspect-[842/595] w-full overflow-hidden text-center shadow-[0_30px_70px_-35px_rgba(63,19,32,0.55)]",
          modern ? "bg-white" : "bg-ivory-50",
        )}
      >
        {modern ? (
          <>
            <div className="absolute inset-y-0 left-0 w-[3.2%] bg-burgundy-700" />
            <div className="absolute inset-y-0 left-[3.2%] w-[0.5%] bg-gold-400" />
            <div className="absolute inset-[5%_3.5%_5%_6%] border border-ivory-300" />
          </>
        ) : (
          <>
            <div className="absolute inset-[3%] border-[0.9cqw] border-burgundy-700" />
            <div className="absolute inset-[5%] border border-gold-400" />
            <div className="absolute inset-[5.8%] border-[0.5px] border-gold-300" />
          </>
        )}
        <div className={cn("absolute inset-0 flex flex-col items-center px-[10%] pt-[5%]", modern && "pl-[12%]")}>
          <span className="grid size-[7cqw] place-items-center rounded-full bg-burgundy-700 font-serif text-[2.2cqw] font-semibold text-gold-300">S&amp;S</span>
          <p className="mt-[1.4cqw] font-serif text-[2.8cqw] font-bold uppercase tracking-wide text-burgundy-700">{academyName}</p>
          {tagline && <p className="font-serif text-[1.3cqw] italic text-charcoal-500">{tagline}</p>}
          <p className="mt-[2.2cqw] text-[2.6cqw] font-bold tracking-[0.5em] text-burgundy-900">CERTIFICATE</p>
          <p className="text-[1.2cqw] tracking-[0.4em] text-gold-600">OF COMPLETION</p>
          <p className="mt-[2.4cqw] font-serif text-[1.7cqw] italic text-charcoal-500">This is to proudly certify that</p>
          <p className="mt-[0.6cqw] border-b border-gold-400 px-[3cqw] pb-[0.4cqw] font-serif text-[4.4cqw] font-bold italic leading-tight text-burgundy-700">
            {cert.studentName}
          </p>
          <p className="mt-[1.5cqw] font-serif text-[1.6cqw] italic text-charcoal-500">has successfully completed the course of study in</p>
          <p className="mt-[0.4cqw] font-serif text-[2.6cqw] font-bold text-charcoal-900">{cert.courseName}</p>
          <p className="mt-[0.8cqw] font-serif text-[1.35cqw] text-charcoal-500">
            Roll No. {cert.enrollmentNumber} &nbsp;•&nbsp; Completed on {formatDate(cert.completionDate, { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" })}
            {cert.grade ? <> &nbsp;•&nbsp; Grade {cert.grade}</> : null}
          </p>
        </div>
        <div className={cn("absolute bottom-[8%] flex w-full items-end justify-between px-[8%]", modern && "pl-[10%]")}>
          <div className="text-left">
            <p className="text-[1.15cqw] font-bold text-charcoal-900">Certificate ID: {cert.certificateId}</p>
            <p className="text-[1.05cqw] text-charcoal-500">Issued on: {formatDate(cert.issueDate, { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" })}</p>
          </div>
          <div className="grid size-[9cqw] place-items-center rounded-full border-2 border-gold-400 text-[0.9cqw] font-bold leading-tight text-gold-600">
            <span>
              OFFICIAL
              <br />
              SEAL
            </span>
          </div>
          <div className="w-[20cqw] border-t border-charcoal-900 pt-[0.5cqw] text-[1.1cqw] font-bold text-charcoal-900">Authorized Signatory</div>
        </div>
        {cert.status === "Revoked" && (
          <div className="absolute inset-0 grid place-items-center">
            <span className="-rotate-[30deg] rounded-xl border-[0.6cqw] border-red-600/60 px-[3cqw] text-[9cqw] font-bold tracking-widest text-red-600/40">REVOKED</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ "Institute" template ------------------------------ */

const PEN = "#1a1f3d";
const SEAL = "#2a4da8";

/** Filled-in blank: dotted rule with the detail "handwritten" over it (same look as the PDF). */
function Blank({ children, grow = 1, print, room = 200 }: { children?: string; grow?: number; print?: boolean; room?: number }) {
  // Shrink long values to fit the blank, like the PDF does (room = approximate width of the blank)
  const len = children?.length ?? 0;
  const size = Math.max(9, Math.min(print ? 15 : 17, room / (Math.max(len, 1) * (print ? 0.5 : 0.56))));
  return (
    <span
      style={{ flexGrow: grow, flexBasis: 0, fontFamily: print ? "Times New Roman, serif" : "Kalam, cursive", color: PEN, fontSize: size }}
      className="mx-[4px] min-w-0 truncate border-b-[1.2px] border-dotted border-charcoal-900 text-center font-bold leading-[1.15]"
    >
      {children || " "}
    </span>
  );
}

const penDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getUTCDate()}-${d.getUTCMonth() + 1}-${d.getUTCFullYear()}`;
};

/**
 * Web preview of the "Institute" certificate, drawn on the same 842×595 canvas as the PDF.
 * The guardian's name is only partly shown here (it is printed in full on the PDF).
 */
function InstitutePreview({ cert, creds }: { cert: PublicCertificate; creds: CertCredentials }) {
  const credLine = credentialsLine(creds, "   •   ");
  const sans = { fontFamily: "Helvetica, Arial, sans-serif" };
  const rel = cert.relation ?? "Daughter";
  const relX = { Son: 91, Daughter: 129, Wife: 170 }[rel];
  const row = "flex h-[34px] items-end whitespace-nowrap pb-[5px] text-[13px] leading-none text-charcoal-900";
  const stampText = "STITCH & STYLE * PAONTA SAHIB * ";
  return (
    <div className="w-full">
      <svg viewBox="0 0 842 595" className="h-auto w-full shadow-[0_30px_70px_-35px_rgba(63,19,32,0.55)]" style={{ fontFamily: "Times New Roman, Times, serif" }} role="img" aria-label={`Certificate for ${cert.studentName}`}>
        <defs>
          <path id="cert-stamp-ring" d="M 360 515 m -28.2 0 a 28.2 28.2 0 1 1 56.4 0 a 28.2 28.2 0 1 1 -56.4 0" />
        </defs>
        {/* Frame */}
        <rect width="842" height="595" fill="#2e0d1a" />
        <rect x="26" y="26" width="790" height="543" fill="#fcf9f2" />
        <rect x="34" y="34" width="774" height="527" fill="none" stroke="#94703f" strokeWidth="0.5" />
        <rect x="36.5" y="36.5" width="769" height="522" fill="none" stroke="#8c6640" strokeWidth="2.4" strokeDasharray="0.7 0.9" />
        <rect x="39" y="39" width="764" height="517" fill="none" stroke="#94703f" strokeWidth="0.5" />

        {/* Emblem */}
        <circle cx="116" cy="108" r="52" fill="#fbf6ed" stroke="#e1d6c7" />
        <circle cx="116" cy="108" r="47" fill="none" stroke="#c9a66a" strokeWidth="0.6" />
        <image href={BRAND_LOGO} x="77" y="73" width="78" height="62" preserveAspectRatio="xMidYMid meet" />

        {/* Heading */}
        <text x="440" y="120" textAnchor="middle" fontSize="64" fill="#330f1f" style={{ fontFamily: "'Great Vibes', cursive" }}>
          Stitch &amp; Style
        </text>
        <text x="440" y="150" textAnchor="middle" fontSize="16" fontStyle="italic" fontWeight="bold" fill="#1f1a1c">Academy &amp; Boutique</text>
        <text x="440" y="176" textAnchor="middle" fontSize="20" fontStyle="italic" fill="#1f1a1c">Fashion Designing Institute</text>
        <text x="440" y="201" textAnchor="middle" fontSize="19" fontStyle="italic" fill="#1f1a1c">Paonta Sahib</text>
        {creds.isoStandard && (
          <text x="440" y="216" textAnchor="middle" fontSize="6.4" fontWeight="bold" letterSpacing="1.6" fill="#8c6640" style={sans}>
            AN {creds.isoStandard.toUpperCase()} CERTIFIED INSTITUTE
          </text>
        )}

        {/* ISO badge and society registration, top-right */}
        {creds.isoStandard && (
          <g style={sans} textAnchor="middle">
            <circle cx="764" cy="92" r="33" fill="#fdf8eb" stroke="#8c6640" strokeWidth="2" />
            <circle cx="764" cy="92" r="29" fill="none" stroke="#c9a66a" strokeWidth="0.6" />
            <text x="764" y="86" fontSize="17" fontWeight="bold" fill="#330f1f" style={{ fontFamily: "Times New Roman, serif" }}>{creds.isoStandard.split(/\s+/)[0]}</text>
            <text x="764" y="96" fontSize="7.5" fontWeight="bold" fill="#330f1f">{creds.isoStandard.split(/\s+/).slice(1).join(" ")}</text>
            <text x="764" y="105" fontSize="5" fontWeight="bold" letterSpacing="1.2" fill="#8c6640">CERTIFIED</text>
            {creds.isoCertificateNumber && <text x="764" y="113" fontSize="4.6" fill="#5c5457">{creds.isoCertificateNumber}</text>}
          </g>
        )}
        {creds.societyRegNumber && (
          <g textAnchor="middle">
            <text x="764" y={creds.isoStandard ? 137 : 70} fontSize="5.6" fontWeight="bold" fill="#8c6640" style={sans}>Regd. No.</text>
            <text x="764" y={creds.isoStandard ? 146 : 79} fontSize="8.5" fontWeight="bold" fill="#330f1f">{creds.societyRegNumber}</text>
          </g>
        )}
        <text x="440" y="246" textAnchor="middle" fontSize="31" fontWeight="bold" fill="#1f1a1c">CERTIFICATE</text>
        <line x1="337" x2="543" y1="251" y2="251" stroke="#1f1a1c" strokeWidth="1.4" />

        {/* Tick over Son / Daughter / Wife */}
        <path d={`M ${relX} 298 l 3 4 l 7 -9`} fill="none" stroke={PEN} strokeWidth="1.3" strokeLinecap="round" />

        {/* Body */}
        <foreignObject x="84" y="259" width="500" height="204">
          <div className="flex flex-col" style={{ fontFamily: "Times New Roman, Times, serif" }}>
            <p className={row}>This is to certify that <Blank room={370}>{cert.studentName.toUpperCase()}</Blank></p>
            <p className={row}>Son/Daughter/Wife of Mr. <Blank room={340}>{cert.guardianMasked}</Blank></p>
            <p className={row}>Has successfully completed his/her <Blank room={240}>{cert.courseName}</Blank> course</p>
            <p className={row}>during the period of duration <Blank grow={1.1} room={150}>{cert.duration?.toUpperCase()}</Blank> for the Session <Blank room={125}>{cert.session}</Blank></p>
            <p className={row}>with <Blank room={150}>{cert.grade}</Blank> Grade from Stitch and Style Academy and Boutique,</p>
            <p className={row}>Paonta Sahib (H.P.)&nbsp;&nbsp;&nbsp; Date of Issue <Blank room={110}>{penDate(cert.issueDate)}</Blank> Roll No. <Blank print room={110}>{cert.enrollmentNumber}</Blank></p>
          </div>
        </foreignObject>

        {/* Footer */}
        <text x="78" y="539" fontSize="13" fontStyle="italic" fontWeight="bold" fill="#1f1a1c">Centre Director Sign.</text>
        <g opacity="0.82" fill="none" stroke={SEAL}>
          <circle cx="360" cy="515" r="38" strokeWidth="2.6" />
          <circle cx="360" cy="515" r="24" strokeWidth="1.2" />
        </g>
        <text fontSize="7.4" fontWeight="bold" fill={SEAL} opacity="0.82" style={{ fontFamily: "Helvetica, Arial, sans-serif" }}>
          <textPath href="#cert-stamp-ring" startOffset="0" textLength="174">
            {stampText}
          </textPath>
        </text>
        <text x="360" y="521" textAnchor="middle" fontSize="18" fontWeight="bold" fill={SEAL} opacity="0.82">S&amp;S</text>
        <text x="466" y="512" fontSize="7" fontWeight="bold" fill="#1f1a1c" style={{ fontFamily: "Helvetica, Arial, sans-serif" }}>Certificate ID</text>
        <text x="466" y="522" fontSize="7.5" fill="#5c5457" style={{ fontFamily: "Helvetica, Arial, sans-serif" }}>{cert.certificateId}</text>

        {/* Fashion illustration (same artwork as the PDF) */}
        <g transform={`translate(604 150) scale(${384 / ART_HEIGHT})`}>
          {FASHION_ART.map((s, i) => (
            <path
              key={i}
              d={s.d}
              fill={s.fill ?? "none"}
              stroke={s.stroke ?? "none"}
              strokeWidth={s.width}
              strokeDasharray={s.dash?.join(" ")}
              strokeLinecap="round"
              opacity={s.opacity}
            />
          ))}
        </g>

        {/* Credentials on the dark frame */}
        <g textAnchor="middle" fill="#e8d6b0" style={sans}>
          {credLine && <text x="421" y="580" fontSize={credLine.length > 190 ? 5.5 : 6.5}>{credLine}</text>}
          {creds.registration && <text x="421" y="589" fontSize="6">{creds.registration}</text>}
        </g>

        {cert.status === "Revoked" && (
          <text x="421" y="330" textAnchor="middle" fontSize="110" fontWeight="bold" fill="#dc2626" opacity="0.35" transform="rotate(-25 421 300)" style={{ fontFamily: "Helvetica, Arial, sans-serif" }}>
            REVOKED
          </text>
        )}
      </svg>
    </div>
  );
}
