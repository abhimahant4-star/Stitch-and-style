import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { Download, Pencil } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { PrintButton } from "@/components/admin/PrintButton";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { MarksheetView } from "@/components/website/MarksheetView";
import { ButtonLink, buttonClasses } from "@/components/ui/Button";
import { getMarksheet, toPublicMarksheet } from "@/services/marksheet.service";
import { getSettings } from "@/services/settings.service";

export const metadata: Metadata = { title: "Marksheet" };

export default async function MarksheetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const [m, settings] = await Promise.all([getMarksheet(id), getSettings()]);
  if (!m) notFound();
  return (
    <>
      <PageHeader
        title="Marksheet"
        description={`${m.marksheetId} · ${m.studentName}`}
        back={{ href: "/admin/marksheets", label: "All marksheets" }}
        actions={
          <>
            <PrintButton label="Print marksheet" />
            <a href={`/api/admin/marksheets/${id}/pdf`} className={buttonClasses("primary", "sm")}>
              <Download className="size-4" /> Download PDF
            </a>
            <ButtonLink href={`/admin/marksheets/${id}/edit`} size="sm" variant="outline" icon={<Pencil className="size-4" />}>
              Edit
            </ButtonLink>
            <DeleteButton
              endpoint={`/api/admin/marksheets/${id}`}
              redirectTo="/admin/marksheets"
              title="Delete marksheet?"
              successMessage={`${m.marksheetId} deleted`}
              message={<>Permanently delete <strong>{m.marksheetId}</strong>?</>}
            />
          </>
        }
      />
      <div className="mx-auto max-w-4xl">
        <MarksheetView sheet={toPublicMarksheet(m)} settings={settings} />
      </div>
    </>
  );
}
