import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { StudentsTable } from "@/components/admin/StudentsTable";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Students" };

export default function StudentsPage() {
  return (
    <>
      <PageHeader
        title="Students"
        description="Search, filter and manage all enrolled students."
        actions={
          <ButtonLink href="/admin/students/new" icon={<Plus className="size-4" />}>
            Add student
          </ButtonLink>
        }
      />
      <StudentsTable />
    </>
  );
}
