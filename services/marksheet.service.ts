import "server-only";
import type { QueryFilter, Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { ApiError, escapeRegex } from "@/lib/api";
import { serialize } from "@/lib/serialize";
import Marksheet, { type MarksheetDoc } from "@/models/Marksheet";
import Student from "@/models/Student";
import { toDate } from "@/lib/validations/common";
import type { MarksheetInput } from "@/lib/validations/marksheet";
import { calculateMarks } from "@/utils/grading";
import { makeMarksheetId } from "@/utils/ids";
import type { MarksheetDTO, Paginated, PublicMarksheet } from "@/types";
import { pageMeta, type ListParams } from "./pagination";

async function buildFromStudent(input: MarksheetInput) {
  const student = await Student.findById(input.student).lean();
  if (!student) throw new ApiError(404, "Selected student no longer exists.");
  const subjects = input.subjects.map((s) => ({ name: s.name.trim(), maxMarks: s.maxMarks, obtainedMarks: s.obtainedMarks }));
  for (const s of subjects) {
    if (s.obtainedMarks > s.maxMarks) throw new ApiError(422, `Obtained marks exceed maximum for ${s.name}`);
  }
  // Authoritative server-side calculation
  const calc = calculateMarks(subjects);
  return {
    student: student._id,
    studentId: student.studentId,
    studentName: student.fullName,
    fatherName: student.fatherName,
    enrollmentNumber: student.enrollmentNumber,
    courseName: input.courseName?.trim() || student.courseName,
    examinationName: input.examinationName.trim(),
    examinationDate: toDate(input.examinationDate)!,
    issueDate: toDate(input.issueDate)!,
    subjects,
    ...calc,
  };
}

async function assertNoDuplicate(studentRef: Types.ObjectId, examinationName: string, excludeId?: string) {
  const dup = await Marksheet.findOne({
    student: studentRef,
    examinationName: new RegExp(`^${escapeRegex(examinationName)}$`, "i"),
  })
    .select("_id marksheetId")
    .lean();
  if (dup && String(dup._id) !== excludeId) {
    throw new ApiError(409, `A marksheet (${dup.marksheetId}) already exists for this student and examination.`);
  }
}

export async function listMarksheets(params: ListParams): Promise<Paginated<MarksheetDTO>> {
  await connectDB();
  const { search, status, page = 1, pageSize = 10 } = params;
  const filter: QueryFilter<MarksheetDoc> = {};
  if (status === "Pass" || status === "Fail") filter.result = status;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ marksheetId: rx }, { studentName: rx }, { enrollmentNumber: rx }, { examinationName: rx }, { courseName: rx }];
  }
  const [items, total] = await Promise.all([
    Marksheet.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Marksheet.countDocuments(filter),
  ]);
  return { items: serialize<MarksheetDTO[]>(items), ...pageMeta(total, page, pageSize) };
}

export async function getMarksheet(id: string): Promise<MarksheetDTO | null> {
  await connectDB();
  const doc = await Marksheet.findById(id).lean();
  return doc ? serialize<MarksheetDTO>(doc) : null;
}

export async function getMarksheetByCode(marksheetId: string): Promise<MarksheetDTO | null> {
  await connectDB();
  const doc = await Marksheet.findOne({ marksheetId: marksheetId.toUpperCase() }).lean();
  return doc ? serialize<MarksheetDTO>(doc) : null;
}

/** Public lookup by marksheet ID or roll number. */
export async function findPublicMarksheets(query: string): Promise<PublicMarksheet[]> {
  await connectDB();
  const q = query.toUpperCase();
  const docs = await Marksheet.find({ $or: [{ marksheetId: q }, { enrollmentNumber: q }] })
    .sort({ examinationDate: -1 })
    .limit(20)
    .lean();
  return serialize<MarksheetDTO[]>(docs).map(toPublicMarksheet);
}

export async function createMarksheet(input: MarksheetInput): Promise<MarksheetDTO> {
  await connectDB();
  const data = await buildFromStudent(input);
  await assertNoDuplicate(data.student, data.examinationName);
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const doc = await Marksheet.create({ ...data, marksheetId: makeMarksheetId() });
      return serialize<MarksheetDTO>(doc.toObject());
    } catch (err) {
      const e = err as { code?: number; keyPattern?: Record<string, unknown> };
      if (e.code === 11000 && e.keyPattern?.marksheetId) continue;
      throw err;
    }
  }
  throw new ApiError(500, "Could not generate a unique marksheet ID. Please try again.");
}

export async function updateMarksheet(id: string, input: MarksheetInput): Promise<MarksheetDTO> {
  await connectDB();
  const data = await buildFromStudent(input);
  await assertNoDuplicate(data.student, data.examinationName, id);
  const doc = await Marksheet.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after", runValidators: true }).lean();
  if (!doc) throw new ApiError(404, "Marksheet not found");
  return serialize<MarksheetDTO>(doc);
}

export async function deleteMarksheet(id: string) {
  await connectDB();
  const res = await Marksheet.findByIdAndDelete(id);
  if (!res) throw new ApiError(404, "Marksheet not found");
}

export function toPublicMarksheet(m: MarksheetDTO): PublicMarksheet {
  const { id: _id, student: _s, studentId: _sid, createdAt: _c, updatedAt: _u, ...rest } = m;
  return rest;
}
