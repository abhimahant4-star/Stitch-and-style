import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { Award, FileSpreadsheet, Pencil, Plus } from "lucide-react";
import { getStudent, getStudentRecords } from "@/services/student.service";
import { PageHeader } from "@/components/admin/PageHeader";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Feedback";
import { formatDate, initials } from "@/utils/format";

export const metadata: Metadata = { title: "Student Profile" };

export default async function StudentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const [s, records] = await Promise.all([getStudent(id), getStudentRecords(id)]);
  if (!s) notFound();

  const rows: [string, React.ReactNode][] = [
    ["Student ID", <span key="sid" className="font-mono">{s.studentId}</span>],
    ["Roll number", <span key="en" className="font-mono">{s.enrollmentNumber}</span>],
    ["Course", s.courseName],
    ["Course duration", s.courseDuration],
    ["Admission date", formatDate(s.admissionDate)],
    ["Father's name", s.fatherName],
    ["Mother's name", s.motherName || "—"],
    ["Date of birth", formatDate(s.dateOfBirth)],
    ["Gender", s.gender || "—"],
    ["Phone", <a key="ph" href={`tel:${s.phone}`} className="text-burgundy-700 hover:underline">{s.phone}</a>],
    ["Email", s.email ? <a key="em" href={`mailto:${s.email}`} className="text-burgundy-700 hover:underline">{s.email}</a> : "—"],
    ["Address", s.address],
  ];

  return (
    <>
      <PageHeader
        title="Student profile"
        back={{ href: "/admin/students", label: "All students" }}
        actions={
          <>
            <ButtonLink href={`/admin/students/${id}/edit`} size="sm" variant="outline" icon={<Pencil className="size-4" />}>
              Edit
            </ButtonLink>
            <DeleteButton
              endpoint={`/api/admin/students/${id}`}
              redirectTo="/admin/students"
              title="Delete student?"
              successMessage={`${s.fullName} was deleted`}
              message={<>Permanently delete <strong>{s.fullName}</strong>? Students with certificates or marksheets cannot be deleted until those are removed.</>}
            />
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-lux p-6 text-center">
          {s.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.photoUrl} alt={s.fullName} className="mx-auto size-28 rounded-full object-cover ring-4 ring-ivory-200" />
          ) : (
            <span className="mx-auto grid size-28 place-items-center rounded-full bg-burgundy-700 font-serif text-4xl text-gold-200">{initials(s.fullName)}</span>
          )}
          <h2 className="mt-5 text-3xl">{s.fullName}</h2>
          <p className="mt-1 text-sm text-charcoal-500">{s.courseName}</p>
          <div className="mt-3">
            <Badge>{s.status}</Badge>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-ivory-300 pt-6">
            <div>
              <p className="font-serif text-3xl">{records.certificates.length}</p>
              <p className="text-xs uppercase tracking-wider text-charcoal-500">Certificates</p>
            </div>
            <div>
              <p className="font-serif text-3xl">{records.marksheets.length}</p>
              <p className="text-xs uppercase tracking-wider text-charcoal-500">Marksheets</p>
            </div>
          </div>
        </div>

        <div className="card-lux p-6 lg:col-span-2">
          <h3 className="font-serif text-2xl">Details</h3>
          <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {rows.map(([k, v]) => (
              <div key={k} className="border-b border-ivory-300 py-3">
                <dt className="text-xs uppercase tracking-wider text-charcoal-500">{k}</dt>
                <dd className="mt-0.5 text-sm text-charcoal-900">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card-lux">
          <div className="flex items-center justify-between border-b border-ivory-300 px-6 py-4">
            <h3 className="flex items-center gap-2 font-serif text-2xl"><Award className="size-5 text-gold-500" /> Certificates</h3>
            <ButtonLink href={`/admin/certificates/new?student=${id}`} size="sm" variant="outline" icon={<Plus className="size-4" />}>Issue</ButtonLink>
          </div>
          {records.certificates.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-charcoal-500">No certificates issued yet.</p>
          ) : (
            <ul className="divide-y divide-ivory-300">
              {records.certificates.map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/certificates/${c.id}/edit`} className="flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-ivory-100">
                    <span>
                      <span className="block font-mono text-sm">{c.certificateId}</span>
                      <span className="block text-xs text-charcoal-500">{c.courseName} · {formatDate(c.issueDate)}</span>
                    </span>
                    <Badge>{c.status}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card-lux">
          <div className="flex items-center justify-between border-b border-ivory-300 px-6 py-4">
            <h3 className="flex items-center gap-2 font-serif text-2xl"><FileSpreadsheet className="size-5 text-gold-500" /> Marksheets</h3>
            <ButtonLink href={`/admin/marksheets/new?student=${id}`} size="sm" variant="outline" icon={<Plus className="size-4" />}>Create</ButtonLink>
          </div>
          {records.marksheets.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-charcoal-500">No marksheets created yet.</p>
          ) : (
            <ul className="divide-y divide-ivory-300">
              {records.marksheets.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/marksheets/${m.id}`} className="flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-ivory-100">
                    <span>
                      <span className="block font-mono text-sm">{m.marksheetId}</span>
                      <span className="block text-xs text-charcoal-500">{m.examinationName} · {m.percentage.toFixed(2)}% · Grade {m.grade}</span>
                    </span>
                    <Badge>{m.result}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
