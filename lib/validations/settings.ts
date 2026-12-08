import { z } from "zod";

const text = (max = 300) => z.string().trim().max(max);
const optText = (max = 300) => text(max).optional();
const optUrl = z.union([z.literal(""), z.url("Enter a valid URL").trim()]).optional();
/** Image reference: a full URL or a file shipped in /public (e.g. /images/academy/class.jpg). */
const localPath = z.string().trim().regex(/^\/(?!\/)[\w\-./]+\.(jpe?g|png|webp|svg)$/i, "Enter a valid URL or /images/... path");
const imageRef = z.union([z.url("Enter a valid URL").trim(), localPath]);
const optImage = z.union([z.literal(""), imageRef]).optional();

export const settingsSchema = z.object({
  academyName: z.string().trim().min(2, "Academy name is required").max(120),
  tagline: optText(200),
  logoUrl: optImage,
  stampUrl: optImage,
  phone: optText(30),
  altPhone: optText(30),
  whatsapp: optText(30),
  email: z.union([z.literal(""), z.email("Enter a valid email").trim()]).optional(),
  address: optText(400),
  mapEmbedUrl: optUrl,
  certificateSignatory: optText(100),
  registration: optText(200),
  isoStandard: z.string().trim().max(40).optional(),
  isoCertificateNumber: z.string().trim().max(40).optional(),
  isoValidUntil: z.string().trim().max(20).optional(),
  udyamNumber: z.union([z.literal(""), z.string().trim().regex(/^UDYAM-[A-Za-z]{2}-\d{2}-\d{7}$/, "Udyam number looks like UDYAM-HP-10-0016335")]).optional(),
  societyRegNumber: z.string().trim().max(40).optional(),
  gstin: z.union([z.literal(""), z.string().trim().regex(/^[0-9A-Za-z]{15}$/, "GSTIN must be 15 letters/numbers")]).optional(),
  feeNotes: optText(1500),
  businessHours: z.array(z.object({ day: text(60).min(1, "Required"), hours: text(60).min(1, "Required") })).max(10),
  social: z.object({ instagram: optUrl, facebook: optUrl, youtube: optUrl, pinterest: optUrl }),
  hero: z.object({ title: optText(160), subtitle: optText(400), image: optImage }),
  about: z.object({
    intro: optText(1500),
    story: optText(4000),
    mission: optText(1500),
    vision: optText(1500),
    approach: optText(2000),
    boutique: optText(2000),
    image: optImage,
  }),
  stats: z.array(z.object({ value: text(20).min(1, "Required"), label: text(60).min(1, "Required") })).max(6),
  courses: z
    .array(
      z.object({
        title: text(120).min(2, "Required"),
        duration: optText(60),
        level: optText(60),
        fee: optText(40),
        feePlan: optText(600),
        description: optText(600),
        image: optImage,
      }),
    )
    .max(20),
  testimonials: z
    .array(z.object({ name: text(100).min(2, "Required"), role: optText(100), quote: text(800).min(10, "Too short") }))
    .max(20),
  achievements: z
    .array(z.object({ title: text(150).min(2, "Required"), description: optText(500), image: optImage }))
    .max(20),
  gallery: z.array(imageRef).max(30),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
