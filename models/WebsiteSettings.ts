import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const CourseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    duration: { type: String, trim: true },
    level: { type: String, trim: true },
    fee: { type: String, trim: true },
    feePlan: { type: String, trim: true },
    description: { type: String, trim: true },
    image: { type: String, trim: true },
  },
  { _id: false },
);

const TestimonialSchema = new Schema(
  { name: { type: String, required: true, trim: true }, role: { type: String, trim: true }, quote: { type: String, required: true, trim: true } },
  { _id: false },
);

const AchievementSchema = new Schema(
  { title: { type: String, required: true, trim: true }, description: { type: String, trim: true }, image: { type: String, trim: true } },
  { _id: false },
);

const StatSchema = new Schema({ value: { type: String, required: true }, label: { type: String, required: true } }, { _id: false });

const HoursSchema = new Schema({ day: { type: String, required: true }, hours: { type: String, required: true } }, { _id: false });

/** Singleton document (key: "site") holding all editable website content. */
const WebsiteSettingsSchema = new Schema(
  {
    key: { type: String, default: "site", unique: true },
    academyName: { type: String, required: true, trim: true },
    tagline: { type: String, trim: true },
    logoUrl: { type: String, trim: true },
    stampUrl: { type: String, trim: true },
    altPhone: { type: String, trim: true },
    registration: { type: String, trim: true },
    gstin: { type: String, trim: true, uppercase: true },
    isoStandard: { type: String, trim: true, maxlength: 40 },
    isoCertificateNumber: { type: String, trim: true, uppercase: true, maxlength: 40 },
    isoValidUntil: { type: String, trim: true, maxlength: 20 },
    udyamNumber: { type: String, trim: true, uppercase: true, maxlength: 30 },
    societyRegNumber: { type: String, trim: true, uppercase: true, maxlength: 40 },
    feeNotes: { type: String, trim: true },
    phone: { type: String, trim: true },
    whatsapp: { type: String, trim: true },
    email: { type: String, trim: true },
    address: { type: String, trim: true },
    mapEmbedUrl: { type: String, trim: true },
    businessHours: { type: [HoursSchema], default: [] },
    social: {
      instagram: { type: String, trim: true },
      facebook: { type: String, trim: true },
      youtube: { type: String, trim: true },
      pinterest: { type: String, trim: true },
    },
    hero: {
      title: { type: String, trim: true },
      subtitle: { type: String, trim: true },
      image: { type: String, trim: true },
    },
    about: {
      intro: { type: String, trim: true },
      story: { type: String, trim: true },
      mission: { type: String, trim: true },
      vision: { type: String, trim: true },
      approach: { type: String, trim: true },
      boutique: { type: String, trim: true },
      image: { type: String, trim: true },
    },
    stats: { type: [StatSchema], default: [] },
    courses: { type: [CourseSchema], default: [] },
    testimonials: { type: [TestimonialSchema], default: [] },
    achievements: { type: [AchievementSchema], default: [] },
    gallery: { type: [String], default: [] },
    certificateSignatory: { type: String, trim: true },
  },
  { timestamps: true },
);

export type WebsiteSettingsDoc = InferSchemaType<typeof WebsiteSettingsSchema>;
const WebsiteSettings =
  (models.WebsiteSettings as Model<WebsiteSettingsDoc>) ||
  model<WebsiteSettingsDoc>("WebsiteSettings", WebsiteSettingsSchema);
export default WebsiteSettings;
