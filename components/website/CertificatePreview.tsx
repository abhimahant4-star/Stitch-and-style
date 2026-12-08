import type { PublicCertificate } from "@/types";
import { formatDate } from "@/utils/format";
import { cn } from "@/utils/cn";

/** Visual preview of the certificate (the downloadable PDF uses the same layout). */
export function CertificatePreview({ cert, academyName, tagline }: { cert: PublicCertificate; academyName: string; tagline?: string }) {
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
