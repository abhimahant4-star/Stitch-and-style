import "server-only";
import type { QueryFilter } from "mongoose";
import { connectDB } from "@/lib/db";
import { ApiError, escapeRegex } from "@/lib/api";
import { serialize } from "@/lib/serialize";
import Student, { type StudentDoc } from "@/models/Student";
import Certificate from "@/models/Certificate";
import Marksheet from "@/models/Marksheet";
import { nextSequence } from "@/models/Counter";
import { ROLL_PREFIX, ROLL_START } from "@/lib/constants";
import { toDate } from "@/lib/validations/common";
import type { StudentInput } from "@/lib/validations/student";
import type { Paginated, StudentDTO } from "@/types";
import { pageMeta, type ListParams } from "./pagination";

function toDoc(input: StudentInput) {
  return {
    ...input,
    email: input.email || undefined,
    motherName: input.motherName || undefined,
    gender: input.gender || undefined,
    photoUrl: input.photoUrl || undefined,
    enrollmentNumber: input.enrollmentNumber ? input.enrollmentNumber.toUpperCase() : undefined,
    dateOfBirth: toDate(input.dateOfBirth),
    admissionDate: toDate(input.admissionDate)!,
  };
}

export async function listStudents(params: ListParams): Promise<Paginated<StudentDTO>> {
  await connectDB();
  const { search, status, course, page = 1, pageSize = 10 } = params;
  const filter: QueryFilter<StudentDoc> = {};
  if (status && ["Active", "Completed", "Inactive"].includes(status)) filter.status = status as StudentDoc["status"];
  if (course) filter.courseName = new RegExp(`^${escapeRegex(course)}$`, "i");
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ fullName: rx }, { enrollmentNumber: rx }, { studentId: rx }, { phone: rx }, { email: rx }];
  }
  const [items, total] = await Promise.all([
    Student.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Student.countDocuments(filter),
  ]);
  return { items: serialize<StudentDTO[]>(items), ...pageMeta(total, page, pageSize) };
}

export async function listCourseNames(): Promise<string[]> {
  await connectDB();
  const names = await Student.distinct("courseName");
  return (names as string[]).sort();
}

export async function getStudent(id: string): Promise<StudentDTO | null> {
  await connectDB();
  const doc = await Student.findById(id).lean();
  return doc ? serialize<StudentDTO>(doc) : null;
}

async function assertUniqueEnrollment(enrollmentNumber: string, excludeId?: string) {
  const existing = await Student.findOne({ enrollmentNumber: enrollmentNumber.toUpperCase() }).select("_id").lean();
  if (existing && String(existing._id) !== excludeId) {
    throw new ApiError(409, "This roll number is already assigned to another student.");
  }
}

/** Issues the next free roll number: SIFT151, SIFT152, … (skips any number already typed in manually). */
async function nextRollNumber(): Promise<string> {
  for (let attempt = 0; attempt < 50; attempt++) {
    const seq = await nextSequence("roll");
    const roll = `${ROLL_PREFIX}${ROLL_START + seq - 1}`;
    if (!(await Student.exists({ enrollmentNumber: roll }))) return roll;
  }
  throw new ApiError(500, "Could not assign a roll number. Please enter one manually.");
}

export async function createStudent(input: StudentInput): Promise<StudentDTO> {
  await connectDB();
  if (input.enrollmentNumber) await assertUniqueEnrollment(input.enrollmentNumber);
  const enrollmentNumber = input.enrollmentNumber ? input.enrollmentNumber.toUpperCase() : await nextRollNumber();
  const seq = await nextSequence("student");
  const studentId = `SSA-STU-${String(seq).padStart(5, "0")}`;
  const doc = await Student.create({ ...toDoc(input), enrollmentNumber, studentId });
  return serialize<StudentDTO>(doc.toObject());
}

export async function updateStudent(id: string, input: StudentInput): Promise<StudentDTO> {
  await connectDB();
  if (input.enrollmentNumber) await assertUniqueEnrollment(input.enrollmentNumber, id);
  const data = toDoc(input); // a blank roll number on edit keeps the existing one
  const unset: Record<string, 1> = {};
  for (const key of ["email", "motherName", "gender", "photoUrl", "dateOfBirth"] as const) {
    if (data[key] === undefined) unset[key] = 1;
  }
  const doc = await Student.findByIdAndUpdate(
    id,
    { $set: Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined)), $unset: unset },
    { returnDocument: "after", runValidators: true },
  ).lean();
  if (!doc) throw new ApiError(404, "Student not found");

  // Keep linked records' snapshot fields in sync with the student's identity
  await Promise.all([
    Certificate.updateMany({ student: id }, { $set: { studentName: doc.fullName, enrollmentNumber: doc.enrollmentNumber } }),
    Marksheet.updateMany(
      { student: id },
      { $set: { studentName: doc.fullName, enrollmentNumber: doc.enrollmentNumber, fatherName: doc.fatherName } },
    ),
  ]);
  return serialize<StudentDTO>(doc);
}

export async function deleteStudent(id: string) {
  await connectDB();
  const [certs, sheets] = await Promise.all([
    Certificate.countDocuments({ student: id }),
    Marksheet.countDocuments({ student: id }),
  ]);
  if (certs + sheets > 0) {
    throw new ApiError(
      409,
      `This student has ${certs} certificate(s) and ${sheets} marksheet(s). Delete those first to remove the student.`,
    );
  }
  const res = await Student.findByIdAndDelete(id);
  if (!res) throw new ApiError(404, "Student not found");
}

export async function getStudentRecords(id: string) {
  await connectDB();
  const [certificates, marksheets] = await Promise.all([
    Certificate.find({ student: id }).sort({ issueDate: -1 }).lean(),
    Marksheet.find({ student: id }).sort({ examinationDate: -1 }).lean(),
  ]);
  return { certificates: serialize<import("@/types").CertificateDTO[]>(certificates), marksheets: serialize<import("@/types").MarksheetDTO[]>(marksheets) };
}
