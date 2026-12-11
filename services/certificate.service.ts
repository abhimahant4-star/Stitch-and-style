import "server-only";
import type { QueryFilter, Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { ApiError, escapeRegex } from "@/lib/api";
import { serialize } from "@/lib/serialize";
import Certificate, { type CertificateDoc } from "@/models/Certificate";
import Student from "@/models/Student";
import { toDate } from "@/lib/validations/common";
import type { CertificateInput } from "@/lib/validations/certificate";
import { makeCertificateId } from "@/utils/ids";
import { guardianForPrint } from "@/utils/format";
import type { CertificateDTO, Paginated, PublicCertificate } from "@/types";
import { pageMeta, type ListParams } from "./pagination";

/** Academic session from admission to completion, e.g. 2024-25 (or just 2025 within one year). */
function sessionLabel(admission: Date | undefined, completion: Date) {
  const end = completion.getUTCFullYear();
  const start = admission ? admission.getUTCFullYear() : end;
  if (start >= end) return String(end);
  return end - start === 1 ? `${start}-${String(end).slice(2)}` : `${start}-${end}`;
}

async function buildFromStudent(input: CertificateInput) {
  const student = await Student.findById(input.student).lean();
  if (!student) throw new ApiError(404, "Selected student no longer exists.");
  const completionDate = toDate(input.completionDate)!;
  return {
    relation: input.relation,
    guardianName: guardianForPrint(input.guardianName) || guardianForPrint(student.fatherName),
    duration: input.duration?.trim() || student.courseDuration,
    session: input.session?.trim() || sessionLabel(student.admissionDate ?? undefined, completionDate),
    student: student._id,
    studentId: student.studentId,
    studentName: student.fullName,
    enrollmentNumber: student.enrollmentNumber,
    courseName: input.courseName?.trim() || student.courseName,
    completionDate,
    issueDate: toDate(input.issueDate)!,
    grade: input.grade?.trim() || undefined,
    template: input.template,
    status: input.status,
  };
}

/** One certificate per student, course and type (a student can have both a course and an internship certificate). */
async function assertNoDuplicate(studentRef: Types.ObjectId, courseName: string, template: CertificateInput["template"], excludeId?: string) {
  const dup = await Certificate.findOne({
    student: studentRef,
    courseName: new RegExp(`^${escapeRegex(courseName)}$`, "i"),
    // older records saved before the Internship type count as course certificates
    template: template === "Internship" ? "Internship" : { $ne: "Internship" },
  })
    .select("_id certificateId")
    .lean();
  if (dup && String(dup._id) !== excludeId) {
    const what = template === "Internship" ? "internship" : "course";
    throw new ApiError(409, `A ${what} certificate (${dup.certificateId}) already exists for this student and ${what}.`);
  }
}

export async function listCertificates(params: ListParams): Promise<Paginated<CertificateDTO>> {
  await connectDB();
  const { search, status, page = 1, pageSize = 10 } = params;
  const filter: QueryFilter<CertificateDoc> = {};
  if (status === "Valid" || status === "Revoked") filter.status = status;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ certificateId: rx }, { studentName: rx }, { enrollmentNumber: rx }, { courseName: rx }];
  }
  const [items, total] = await Promise.all([
    Certificate.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Certificate.countDocuments(filter),
  ]);
  return { items: serialize<CertificateDTO[]>(items), ...pageMeta(total, page, pageSize) };
}

export async function getCertificate(id: string): Promise<CertificateDTO | null> {
  await connectDB();
  const doc = await Certificate.findById(id).lean();
  return doc ? serialize<CertificateDTO>(doc) : null;
}

/** The photo saved on the certificate's student record (printed on the certificate PDF). */
export async function getCertificateStudentPhoto(studentRef: string): Promise<string | undefined> {
  if (!/^[a-f\d]{24}$/i.test(studentRef)) return undefined;
  await connectDB();
  const student = await Student.findById(studentRef).select("photoUrl").lean();
  return student?.photoUrl || undefined;
}

export async function getCertificateByCode(certificateId: string): Promise<CertificateDTO | null> {
  await connectDB();
  const doc = await Certificate.findOne({ certificateId: certificateId.toUpperCase() }).lean();
  return doc ? serialize<CertificateDTO>(doc) : null;
}

export async function createCertificate(input: CertificateInput): Promise<CertificateDTO> {
  await connectDB();
  const data = await buildFromStudent(input);
  await assertNoDuplicate(data.student, data.courseName, data.template);

  // Retry on the (very unlikely) event of a random ID collision
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const doc = await Certificate.create({
        ...data,
        certificateId: makeCertificateId(),
        revokedAt: data.status === "Revoked" ? new Date() : undefined,
      });
      return serialize<CertificateDTO>(doc.toObject());
    } catch (err) {
      const e = err as { code?: number; keyPattern?: Record<string, unknown> };
      if (e.code === 11000 && e.keyPattern?.certificateId) continue;
      throw err;
    }
  }
  throw new ApiError(500, "Could not generate a unique certificate ID. Please try again.");
}

export async function updateCertificate(id: string, input: CertificateInput): Promise<CertificateDTO> {
  await connectDB();
  const existing = await Certificate.findById(id).lean();
  if (!existing) throw new ApiError(404, "Certificate not found");
  const data = await buildFromStudent(input);
  await assertNoDuplicate(data.student, data.courseName, data.template, id);

  const statusChanged = existing.status !== data.status;
  const { grade, ...rest } = data;
  const $set: Record<string, unknown> = { ...rest };
  const $unset: Record<string, 1> = {};
  if (grade) $set.grade = grade;
  else $unset.grade = 1;
  if (statusChanged && data.status === "Revoked") $set.revokedAt = new Date();
  if (statusChanged && data.status === "Valid") Object.assign($unset, { revokedAt: 1, revokedReason: 1 });
  const update = Object.keys($unset).length ? { $set, $unset } : { $set };

  const doc = await Certificate.findByIdAndUpdate(id, update, { returnDocument: "after", runValidators: true }).lean();
  return serialize<CertificateDTO>(doc);
}

export async function setCertificateStatus(id: string, status: "Valid" | "Revoked", reason?: string) {
  await connectDB();
  const update =
    status === "Revoked"
      ? { $set: { status, revokedAt: new Date(), ...(reason ? { revokedReason: reason } : {}) } }
      : { $set: { status }, $unset: { revokedAt: 1, revokedReason: 1 } };
  const doc = await Certificate.findByIdAndUpdate(id, update, { returnDocument: "after" }).lean();
  if (!doc) throw new ApiError(404, "Certificate not found");
  return serialize<CertificateDTO>(doc);
}

export async function deleteCertificate(id: string) {
  await connectDB();
  const res = await Certificate.findByIdAndDelete(id);
  if (!res) throw new ApiError(404, "Certificate not found");
}

/** Returns only publicly approved fields — never internal IDs or student contact details. */
export function toPublicCertificate(c: CertificateDTO): PublicCertificate {
  return {
    certificateId: c.certificateId,
    studentName: c.studentName,
    courseName: c.courseName,
    enrollmentNumber: c.enrollmentNumber,
    completionDate: c.completionDate,
    issueDate: c.issueDate,
    grade: c.grade,
    duration: c.duration,
    session: c.session,
    relation: c.relation,
    // Shown on the public preview only partly; the full name is printed on the certificate itself
    guardianMasked: guardianForPrint(c.guardianName)
      ?.toUpperCase()
      .split(/\s+/)
      .map((w) => w[0] + "•".repeat(Math.max(0, w.length - 1)))
      .join(" "),
    status: c.status,
    template: c.template,
  };
}
