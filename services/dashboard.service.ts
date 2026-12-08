import "server-only";
import { connectDB } from "@/lib/db";
import { serialize } from "@/lib/serialize";
import Student from "@/models/Student";
import Certificate from "@/models/Certificate";
import Marksheet from "@/models/Marksheet";
import Enquiry from "@/models/Enquiry";
import type { StudentDTO } from "@/types";

export type Activity = { type: "student" | "certificate" | "marksheet" | "enquiry"; title: string; detail: string; href: string; at: string };

export async function getDashboardData() {
  await connectDB();
  const [totalStudents, activeStudents, totalCertificates, totalMarksheets, totalEnquiries, newEnquiries] =
    await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: "Active" }),
      Certificate.countDocuments(),
      Marksheet.countDocuments(),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "New" }),
    ]);

  const [students, certs, sheets, enquiries] = await Promise.all([
    Student.find().sort({ createdAt: -1 }).limit(6).lean(),
    Certificate.find().sort({ updatedAt: -1 }).limit(5).select("certificateId studentName status updatedAt createdAt").lean(),
    Marksheet.find().sort({ updatedAt: -1 }).limit(5).select("marksheetId studentName examinationName updatedAt").lean(),
    Enquiry.find().sort({ createdAt: -1 }).limit(5).select("name subject createdAt").lean(),
  ]);

  const activity: Activity[] = [
    ...students.slice(0, 5).map((s) => ({
      type: "student" as const,
      title: `New student: ${s.fullName}`,
      detail: `${s.enrollmentNumber} · ${s.courseName}`,
      href: `/admin/students/${s._id}`,
      at: new Date(s.createdAt).toISOString(),
    })),
    ...certs.map((c) => ({
      type: "certificate" as const,
      title: `Certificate ${c.status === "Revoked" ? "revoked" : "issued"}: ${c.studentName}`,
      detail: c.certificateId,
      href: `/admin/certificates/${c._id}/edit`,
      at: new Date(c.updatedAt).toISOString(),
    })),
    ...sheets.map((m) => ({
      type: "marksheet" as const,
      title: `Marksheet: ${m.studentName}`,
      detail: `${m.marksheetId} · ${m.examinationName}`,
      href: `/admin/marksheets/${m._id}`,
      at: new Date(m.updatedAt).toISOString(),
    })),
    ...enquiries.map((e) => ({
      type: "enquiry" as const,
      title: `Enquiry from ${e.name}`,
      detail: e.subject,
      href: `/admin/enquiries`,
      at: new Date(e.createdAt).toISOString(),
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 10);

  return {
    stats: { totalStudents, activeStudents, totalCertificates, totalMarksheets, totalEnquiries, newEnquiries },
    recentStudents: serialize<StudentDTO[]>(students),
    activity,
  };
}
