import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const STUDENT_STATUSES = ["Active", "Completed", "Inactive"] as const;
export const GENDERS = ["Female", "Male", "Other"] as const;

const StudentSchema = new Schema(
  {
    studentId: { type: String, required: true, unique: true, trim: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    fatherName: { type: String, required: true, trim: true, maxlength: 120 },
    motherName: { type: String, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, required: true, trim: true, maxlength: 500 },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: GENDERS },
    courseName: { type: String, required: true, trim: true },
    enrollmentNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
    admissionDate: { type: Date, required: true },
    courseDuration: { type: String, required: true, trim: true },
    photoUrl: { type: String, trim: true },
    status: { type: String, enum: STUDENT_STATUSES, default: "Active", index: true },
  },
  { timestamps: true },
);

StudentSchema.index({ fullName: 1 });
StudentSchema.index({ phone: 1 });
StudentSchema.index({ courseName: 1 });
StudentSchema.index({ createdAt: -1 });

export type StudentDoc = InferSchemaType<typeof StudentSchema>;
const Student = (models.Student as Model<StudentDoc>) || model<StudentDoc>("Student", StudentSchema);
export default Student;
