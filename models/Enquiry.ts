import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const ENQUIRY_STATUSES = ["New", "Contacted", "Converted", "Closed"] as const;

const EnquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 150 },
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: "New", index: true },
    notes: { type: String, trim: true, maxlength: 2000 },
    ip: { type: String, select: false },
  },
  { timestamps: true },
);

EnquirySchema.index({ email: 1 });
EnquirySchema.index({ createdAt: -1 });

export type EnquiryDoc = InferSchemaType<typeof EnquirySchema>;
const Enquiry = (models.Enquiry as Model<EnquiryDoc>) || model<EnquiryDoc>("Enquiry", EnquirySchema);
export default Enquiry;
