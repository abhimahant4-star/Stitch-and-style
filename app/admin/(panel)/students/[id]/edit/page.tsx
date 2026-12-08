import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { PageHeader } from "@/components/admin/PageHeader";
import { StudentForm } from "@/components/admin/StudentForm";
import { getStudent } from "@/services/student.service";
import { getCourseOptions } from "@/services/options";

export const metadata: Metadata = { title: "Edit Student" };

export default async function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const [student, courseOptions] = await Promise.all([getStudent(id), getCourseOptions()]);
  if (!student) notFound();
  return (
    <>
      <PageHeader title={`Edit ${student.fullName}`} back={{ href: `/admin/students/${id}`, label: "Back to profile" }} />
      <StudentForm student={student} courseOptions={courseOptions} />
    </>
  );
}
