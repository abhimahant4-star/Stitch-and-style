import { z } from "zod";
import { dateString, objectId } from "./common";

export const certificateStatuses = ["Valid", "Revoked"] as const;
export const certificateTemplates = ["Classic", "Modern"] as const;

export const certificateSchema = z
  .object({
    student: objectId,
    courseName: z.string().trim().max(150).optional(),
    completionDate: dateString,
    issueDate: dateString,
    grade: z.string().trim().max(10).optional(),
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
