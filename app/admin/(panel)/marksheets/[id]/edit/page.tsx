import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { PageHeader } from "@/components/admin/PageHeader";
import { MarksheetForm } from "@/components/admin/MarksheetForm";
import { getMarksheet } from "@/services/marksheet.service";
import { getStudent } from "@/services/student.service";
import { Alert } from "@/components/ui/Feedback";

export const metadata: Metadata = { title: "Edit Marksheet" };

export default async function EditMarksheetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const m = await getMarksheet(id);
  if (!m) notFound();
  const s = await getStudent(m.student);
  return (
    <>
      <PageHeader title="Edit marksheet" description={`${m.marksheetId} · ${m.studentName}`} back={{ href: `/admin/marksheets/${id}`, label: "Back to marksheet" }} />
      {!s && <Alert tone="error" className="mb-6">The linked student record no longer exists. Select a student to save changes.</Alert>}
      <MarksheetForm marksheet={m} initialStudent={s ? { id: s.id, fullName: s.fullName, enrollmentNumber: s.enrollmentNumber, courseName: s.courseName, studentId: s.studentId } : null} />
    </>
  );
}
