import { z } from "zod";

export const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date");
export const optionalDateString = z.union([z.literal(""), dateString]).optional();
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9\s-]{6,16}$/, "Enter a valid phone number");
export const optionalUrl = z.union([z.literal(""), z.url("Enter a valid URL").trim()]).optional();

/**
 * Image reference: a full URL, an uploaded image (/api/media/<id>.jpg) or a file shipped in
 * /public (e.g. /images/academy/class.jpg).
 */
const localImagePath = z.string().trim().regex(/^\/(?!\/)[\w\-./]+\.(jpe?g|png|webp|svg)$/i, "Upload an image or enter a valid image URL");
export const imageRef = z.union([z.url({ protocol: /^https?$/, message: "Enter a valid URL" }).trim(), localImagePath]);
export const optionalImage = z.union([z.literal(""), imageRef]).optional();
export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Please select a valid record");

export function toDate(value?: string | null) {
  return value ? new Date(`${value}T00:00:00.000Z`) : undefined;
}
