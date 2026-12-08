import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { StudentForm } from "@/components/admin/StudentForm";
import { getCourseOptions } from "@/services/options";

export const metadata: Metadata = { title: "Add Student" };

export default async function NewStudentPage() {
  return (
    <>
      <PageHeader title="Add student" description="A unique Student ID is generated automatically." back={{ href: "/admin/students", label: "All students" }} />
      <StudentForm courseOptions={await getCourseOptions()} />
    </>
  );
}
