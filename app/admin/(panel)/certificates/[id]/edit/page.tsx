import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { Download, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { CertificateForm } from "@/components/admin/CertificateForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { getCertificate } from "@/services/certificate.service";
import { getStudent } from "@/services/student.service";
import { getCourseOptions } from "@/services/options";
import { Alert } from "@/components/ui/Feedback";
import { buttonClasses } from "@/components/ui/Button";
import { formatDate } from "@/utils/format";

export const metadata: Metadata = { title: "Edit Certificate" };

export default async function EditCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const cert = await getCertificate(id);
  if (!cert) notFound();
  const s = await getStudent(cert.student);

  return (
    <>
      <PageHeader
        title="Edit certificate"
        description={`${cert.certificateId} · ${cert.studentName}`}
        back={{ href: "/admin/certificates", label: "All certificates" }}
        actions={
          <>
            <a href={`/api/admin/certificates/${id}/pdf?inline`} target="_blank" rel="noreferrer" className={buttonClasses("outline", "sm")}>
              <ExternalLink className="size-4" /> Preview PDF
            </a>
            <a href={`/api/admin/certificates/${id}/pdf`} className={buttonClasses("primary", "sm")}>
              <Download className="size-4" /> Download PDF
            </a>
            <DeleteButton
              endpoint={`/api/admin/certificates/${id}`}
              redirectTo="/admin/certificates"
              title="Delete certificate?"
              successMessage={`${cert.certificateId} deleted`}
              message={<>Permanently delete <strong>{cert.certificateId}</strong>? It will no longer verify on the website.</>}
            />
          </>
        }
      />
      {cert.status === "Revoked" && (
        <Alert tone="warning" title="This certificate is revoked" className="mb-6">
          Revoked on {formatDate(cert.revokedAt)}
          {cert.revokedReason ? ` — ${cert.revokedReason}` : ""}. Change the status to “Valid” to restore it.
        </Alert>
      )}
      {!s && (
        <Alert tone="error" className="mb-6">
          The linked student record no longer exists. Select a student to save changes.
        </Alert>
      )}
      <CertificateForm
        courseOptions={await getCourseOptions()}
        certificate={cert}
        initialStudent={s ? { id: s.id, fullName: s.fullName, enrollmentNumber: s.enrollmentNumber, courseName: s.courseName, studentId: s.studentId, gender: s.gender, fatherName: s.fatherName } : null}
      />
    </>
  );
}
