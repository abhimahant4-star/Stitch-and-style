import { z } from "zod";
import { phoneSchema } from "./common";

export const enquiryStatuses = ["New", "Contacted", "Converted", "Closed"] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: phoneSchema,
  email: z.email("Enter a valid email").trim().max(150),
  subject: z.string().trim().min(3, "Please add a subject").max(150),
  message: z.string().trim().min(10, "Message should be at least 10 characters").max(2000),
  // Honeypot — real users never fill this hidden field
  website: z.string().max(0).optional(),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const enquiryUpdateSchema = z.object({
  status: z.enum(enquiryStatuses),
  notes: z.string().trim().max(2000).optional(),
});
