import type { Metadata } from "next";
import { isValidObjectId } from "mongoose";
import { PageHeader } from "@/components/admin/PageHeader";
import { CertificateForm } from "@/components/admin/CertificateForm";
import { getStudent } from "@/services/student.service";
import { getCourseOptions } from "@/services/options";

export const metadata: Metadata = { title: "Create Certificate" };

export default async function NewCertificatePage({ searchParams }: { searchParams: Promise<{ student?: string }> }) {
  const { student } = await searchParams;
  const s = student && isValidObjectId(student) ? await getStudent(student) : null;
  return (
    <>
      <PageHeader title="Create certificate" description="A unique Certificate ID and verification QR code are generated automatically." back={{ href: "/admin/certificates", label: "All certificates" }} />
      <CertificateForm courseOptions={await getCourseOptions()} initialStudent={s ? { id: s.id, fullName: s.fullName, enrollmentNumber: s.enrollmentNumber, courseName: s.courseName, studentId: s.studentId, gender: s.gender, fatherName: s.fatherName } : null} />
    </>
  );
}
