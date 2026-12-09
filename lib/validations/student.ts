import { z } from "zod";
import { dateString, optionalDateString, optionalImage, phoneSchema } from "./common";

export const studentStatuses = ["Active", "Completed", "Inactive"] as const;
export const genders = ["Female", "Male", "Other"] as const;

export const studentSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  fatherName: z.string().trim().min(2, "Father's name is required").max(120),
  motherName: z.string().trim().max(120).optional(),
  phone: phoneSchema,
  email: z.union([z.literal(""), z.email("Enter a valid email").trim()]).optional(),
  address: z.string().trim().min(5, "Address is required").max(500),
  dateOfBirth: optionalDateString,
  gender: z.union([z.literal(""), z.enum(genders)]).optional(),
  courseName: z.string().trim().min(2, "Course name is required").max(150),
  /** Roll number. Leave blank when creating a student to auto-assign the next one (SIFT151, SIFT152, …). */
  enrollmentNumber: z.union([
    z.literal(""),
    z
      .string()
      .trim()
      .min(3, "Roll number must be at least 3 characters")
      .max(30)
      .regex(/^[A-Za-z0-9/-]+$/, "Use letters, numbers, - or / only"),
  ]),
  admissionDate: dateString,
  courseDuration: z.string().trim().min(1, "Course duration is required").max(50),
  photoUrl: optionalImage,
  status: z.enum(studentStatuses),
});

export type StudentInput = z.infer<typeof studentSchema>;
