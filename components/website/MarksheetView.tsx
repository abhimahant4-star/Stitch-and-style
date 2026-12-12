import type { PublicMarksheet, SiteSettings } from "@/types";
import { formatDate, withoutBoutique } from "@/utils/format";
import { PASS_PERCENTAGE, subjectPassed } from "@/utils/grading";
import { cn } from "@/utils/cn";

/** Read-only, print-friendly marksheet layout (used publicly and in the admin panel). */
export function MarksheetView({ sheet, settings }: { sheet: PublicMarksheet; settings: Pick<SiteSettings, "academyName" | "tagline" | "address" | "phone" | "email"> }) {
  const info: [string, string][] = [
    ["Student Name", sheet.studentName],
    ["Roll Number", sheet.enrollmentNumber],
    ["Father's Name", sheet.fatherName || "—"],
    ["Marksheet ID", sheet.marksheetId],
    ["Course Name", sheet.courseName],
    ["Examination Date", formatDate(sheet.examinationDate)],
  ];
  return (
    <article className="print-area overflow-hidden rounded-2xl border-2 border-burgundy-700 bg-white shadow-[0_30px_70px_-40px_rgba(63,19,32,0.55)]">
      <div className="m-1 rounded-xl border border-gold-300">
        <header className="flex flex-col items-center gap-4 bg-ivory-100 px-6 py-6 text-center sm:flex-row sm:text-left">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-burgundy-700 font-serif text-xl font-semibold italic text-gold-200">S&amp;S</span>
          <div>
            <h2 className="font-serif text-2xl font-bold uppercase tracking-wide text-burgundy-700 sm:text-3xl">{withoutBoutique(settings.academyName)}</h2>
            {settings.tagline && <p className="font-serif italic text-charcoal-500">{settings.tagline}</p>}
            <p className="mt-1 text-xs text-charcoal-500">{[settings.address, settings.phone, settings.email].filter(Boolean).join("  |  ")}</p>
          </div>
        </header>
        <div className="border-y border-gold-300 py-4 text-center">
          <p className="text-sm font-bold tracking-[0.4em] text-burgundy-900">STATEMENT OF MARKS</p>
          <p className="mt-1 font-serif italic text-charcoal-500">{sheet.examinationName}</p>
        </div>

        <div className="p-5 sm:p-8">
          <dl className="grid gap-x-8 gap-y-4 rounded-xl border border-ivory-300 p-5 sm:grid-cols-2">
            {info.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[0.65rem] uppercase tracking-[0.18em] text-gold-600">{k}</dt>
                <dd className="mt-0.5 font-semibold text-charcoal-900">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-sm">
              <thead>
                <tr className="bg-burgundy-700 text-left text-[0.7rem] uppercase tracking-wider text-white">
                  <th className="px-3 py-2.5 text-center">S.No</th>
                  <th className="px-3 py-2.5">Subject</th>
                  <th className="px-3 py-2.5 text-center">Maximum Marks</th>
                  <th className="px-3 py-2.5 text-center">Obtained Marks</th>
                  <th className="px-3 py-2.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {sheet.subjects.map((s, i) => {
                  const pass = subjectPassed(s);
                  return (
                    <tr key={s.name} className={cn("border-b border-ivory-300", i % 2 === 0 && "bg-ivory-100/70")}>
                      <td className="px-3 py-2.5 text-center">{i + 1}</td>
                      <td className="px-3 py-2.5">{s.name}</td>
                      <td className="px-3 py-2.5 text-center">{s.maxMarks}</td>
                      <td className="px-3 py-2.5 text-center font-semibold">{s.obtainedMarks}</td>
                      <td className={cn("px-3 py-2.5 text-center font-semibold", pass ? "text-emerald-700" : "text-red-700")}>{pass ? "Pass" : "Fail"}</td>
                    </tr>
                  );
                })}
                <tr className="bg-burgundy-900 font-semibold text-white">
                  <td className="px-3 py-2.5" />
                  <td className="px-3 py-2.5">Total</td>
                  <td className="px-3 py-2.5 text-center">{sheet.totalMaxMarks}</td>
                  <td className="px-3 py-2.5 text-center text-gold-300">{sheet.totalObtainedMarks}</td>
                  <td className="px-3 py-2.5" />
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Total Marks", `${sheet.totalObtainedMarks} / ${sheet.totalMaxMarks}`, "text-charcoal-900"],
              ["Percentage", `${sheet.percentage.toFixed(2)}%`, "text-charcoal-900"],
              ["Grade", sheet.grade, "text-burgundy-700"],
              ["Result", sheet.result.toUpperCase(), sheet.result === "Pass" ? "text-emerald-700" : "text-red-700"],
            ].map(([k, v, c]) => (
              <div key={k} className="rounded-xl border border-gold-300 bg-ivory-100 px-3 py-4 text-center">
                <p className="text-[0.62rem] uppercase tracking-[0.18em] text-gold-600">{k}</p>
                <p className={cn("mt-1 text-xl font-bold", c)}>{v}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[0.7rem] text-charcoal-500">
            Grading: A+ (90%+), A (80–89), B+ (70–79), B (60–69), C (50–59), D ({PASS_PERCENTAGE}–49), F (below {PASS_PERCENTAGE}). Minimum {PASS_PERCENTAGE}% required in each subject to pass.
          </p>

          <div className="mt-10 flex flex-col items-center justify-between gap-6 sm:flex-row sm:items-end">
            <p className="text-sm">
              <span className="text-charcoal-500">Issue Date:</span> <span className="font-semibold">{formatDate(sheet.issueDate)}</span>
            </p>
            <OfficialStamp />
            <div className="w-48 border-t border-charcoal-900 pt-1 text-center text-xs font-semibold">Controller of Examinations</div>
          </div>
        </div>
      </div>
    </article>
  );
}

/** The academy's blue ink stamp, matching the one printed on the PDF (inkStamp in services/pdf/shared.ts). */
function OfficialStamp() {
  const ink = "#2a4da8";
  return (
    <svg viewBox="0 0 80 80" className="size-24 shrink-0" role="img" aria-label="Official seal of Stitch and Style Academy">
      <defs>
        <path id="ms-stamp-ring" d="M 11.8 40 a 28.2 28.2 0 1 1 56.4 0 a 28.2 28.2 0 1 1 -56.4 0" />
      </defs>
      <g opacity="0.82">
        <circle cx="40" cy="40" r="38" fill="none" stroke={ink} strokeWidth="2.6" />
        <circle cx="40" cy="40" r="24" fill="none" stroke={ink} strokeWidth="1.2" />
        <text fontSize="7.4" fontWeight="bold" fill={ink} style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
          <textPath href="#ms-stamp-ring" startOffset="0" textLength="174">
            STITCH &amp; STYLE * PAONTA SAHIB *
          </textPath>
        </text>
        <text x="40" y="46" textAnchor="middle" fontSize="18" fontWeight="bold" fill={ink} style={{ fontFamily: "Times New Roman, serif" }}>
          S&amp;S
        </text>
      </g>
    </svg>
  );
}
