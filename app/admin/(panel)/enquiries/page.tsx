import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { EnquiriesManager } from "@/components/admin/EnquiriesManager";

export const metadata: Metadata = { title: "Enquiries" };

export default function EnquiriesPage() {
  return (
    <>
      <PageHeader title="Enquiries" description="Messages from the website contact form." />
      <EnquiriesManager />
    </>
  );
}
