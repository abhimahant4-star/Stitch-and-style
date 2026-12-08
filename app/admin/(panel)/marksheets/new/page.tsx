import type { Metadata } from "next";
import { isValidObjectId } from "mongoose";
import { PageHeader } from "@/components/admin/PageHeader";
import { MarksheetForm } from "@/components/admin/MarksheetForm";
import { getStudent } from "@/services/student.service";

export const metadata: Metadata = { title: "Create Marksheet" };

export default async function NewMarksheetPage({ searchParams }: { searchParams: Promise<{ student?: string }> }) {
  const { student } = await searchParams;
  const s = student && isValidObjectId(student) ? await getStudent(student) : null;
  return (
    <>
      <PageHeader title="Create marksheet" description="Totals, percentage, grade and result are calculated automatically." back={{ href: "/admin/marksheets", label: "All marksheets" }} />
      <MarksheetForm initialStudent={s ? { id: s.id, fullName: s.fullName, enrollmentNumber: s.enrollmentNumber, courseName: s.courseName, studentId: s.studentId } : null} />
    </>
  );
}
