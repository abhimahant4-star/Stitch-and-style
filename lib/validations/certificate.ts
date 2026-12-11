import { z } from "zod";
import { dateString, objectId } from "./common";

export const certificateStatuses = ["Valid", "Revoked"] as const;
export const certificateTemplates = ["Signature", "Internship"] as const;
/** Admin labels: "Signature" is the course / training certificate. */
export const CERTIFICATE_TYPE_LABELS: Record<(typeof certificateTemplates)[number], string> = { Signature: "Course / Training", Internship: "Internship" };
export const certificateRelations = ["Son", "Daughter", "Wife"] as const;

export const certificateSchema = z
  .object({
    student: objectId,
    courseName: z.string().trim().max(150).optional(),
    completionDate: dateString,
    issueDate: dateString,
    grade: z.string().trim().max(10).optional(),
    // Printed as "<relation> of Mr. <guardianName>"; a blank name falls back to the student's father
    relation: z.enum(certificateRelations, { message: "Choose Son, Daughter or Wife" }),
    guardianName: z.string().trim().max(120).optional(),
    duration: z.string().trim().max(40).optional(),
    session: z.string().trim().max(20).optional(),
    template: z.enum(certificateTemplates),
    status: z.enum(certificateStatuses),
  })
  .refine((d) => d.issueDate >= d.completionDate, {
    message: "Issue date cannot be before the completion date",
    path: ["issueDate"],
  });

export type CertificateInput = z.infer<typeof certificateSchema>;

export const certificateStatusSchema = z.object({
  status: z.enum(certificateStatuses),
  reason: z.string().trim().max(300).optional(),
});

export const certificateIdSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(4, "Enter a certificate ID")
  .max(40)
  .regex(/^[A-Z0-9-]+$/, "Certificate ID contains invalid characters");
