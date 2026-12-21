import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const CERTIFICATE_STATUSES = ["Valid", "Revoked"] as const;
export const CERTIFICATE_TEMPLATES = ["Signature", "Internship"] as const;
export const CERTIFICATE_RELATIONS = ["Son", "Daughter", "Wife"] as const;

const CertificateSchema = new Schema(
  {
    certificateId: { type: String, required: true, unique: true, trim: true, uppercase: true },
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    // Snapshot of student details at time of issue (keeps the certificate stable)
    studentId: { type: String, required: true, trim: true },
    studentName: { type: String, required: true, trim: true },
    courseName: { type: String, required: true, trim: true },
    enrollmentNumber: { type: String, required: true, trim: true, uppercase: true, index: true },
    completionDate: { type: Date, required: true },
    issueDate: { type: Date, required: true },
    grade: { type: String, trim: true, maxlength: 10 },
    // Printed on the certificate (snapshot; filled from the student record when left blank)
    relation: { type: String, enum: CERTIFICATE_RELATIONS },
    guardianName: { type: String, trim: true, maxlength: 120 },
    duration: { type: String, trim: true, maxlength: 40 },
    session: { type: String, trim: true, maxlength: 20 },
    status: { type: String, enum: CERTIFICATE_STATUSES, default: "Valid", index: true },
    template: { type: String, enum: CERTIFICATE_TEMPLATES, default: "Signature" },
    revokedAt: { type: Date },
    revokedReason: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true },
);

// One certificate per student, course and type: a course and an internship certificate can coexist
CertificateSchema.index({ student: 1, courseName: 1, template: 1 }, { unique: true });
CertificateSchema.index({ studentName: 1 });

export type CertificateDoc = InferSchemaType<typeof CertificateSchema>;
const Certificate =
  (models.Certificate as Model<CertificateDoc>) || model<CertificateDoc>("Certificate", CertificateSchema);
export default Certificate;
