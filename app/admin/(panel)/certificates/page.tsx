import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { CertificatesTable } from "@/components/admin/CertificatesTable";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Certificates" };

export default function CertificatesPage() {
  return (
    <>
      <PageHeader
        title="Certificates"
        description="Issue, revoke, restore and download student certificates."
        actions={
          <ButtonLink href="/admin/certificates/new" icon={<Plus className="size-4" />}>
            Create certificate
          </ButtonLink>
        }
      />
      <CertificatesTable />
    </>
  );
}
