import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { MarksheetsTable } from "@/components/admin/MarksheetsTable";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Marksheets" };

export default function MarksheetsPage() {
  return (
    <>
      <PageHeader
        title="Marksheets"
        description="Create, edit, print and download examination marksheets."
        actions={
          <ButtonLink href="/admin/marksheets/new" icon={<Plus className="size-4" />}>
            Create marksheet
          </ButtonLink>
        }
      />
      <MarksheetsTable />
    </>
  );
}
