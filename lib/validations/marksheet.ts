import { z } from "zod";
import { dateString, objectId } from "./common";

export const subjectSchema = z
  .object({
    name: z.string().trim().min(1, "Subject name is required").max(120),
    maxMarks: z.number({ error: "Required" }).int("Whole numbers only").min(1, "Min 1").max(1000, "Max 1000"),
    obtainedMarks: z.number({ error: "Required" }).min(0, "Cannot be negative").max(1000),
  })
  .refine((s) => s.obtainedMarks <= s.maxMarks, {
    message: "Cannot exceed maximum marks",
    path: ["obtainedMarks"],
  });

export const marksheetSchema = z
  .object({
    student: objectId,
    courseName: z.string().trim().max(150).optional(),
    examinationName: z.string().trim().min(2, "Examination name is required").max(150),
    examinationDate: dateString,
    issueDate: dateString,
    subjects: z.array(subjectSchema).min(1, "Add at least one subject").max(30, "Maximum 30 subjects"),
  })
  .refine((d) => d.issueDate >= d.examinationDate, {
    message: "Issue date cannot be before the examination date",
    path: ["issueDate"],
  })
  .refine((d) => new Set(d.subjects.map((s) => s.name.toLowerCase())).size === d.subjects.length, {
    message: "Subject names must be unique",
    path: ["subjects"],
  });

export type MarksheetInput = z.infer<typeof marksheetSchema>;

export const marksheetQuerySchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(3, "Enter a marksheet ID or roll number")
  .max(40)
  .regex(/^[A-Z0-9/-]+$/, "Invalid characters in search");
