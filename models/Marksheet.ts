import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const SubjectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    maxMarks: { type: Number, required: true, min: 1, max: 1000 },
    obtainedMarks: { type: Number, required: true, min: 0, max: 1000 },
  },
  { _id: false },
);

const MarksheetSchema = new Schema(
  {
    marksheetId: { type: String, required: true, unique: true, trim: true, uppercase: true },
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    studentId: { type: String, required: true, trim: true },
    studentName: { type: String, required: true, trim: true },
    fatherName: { type: String, trim: true },
    enrollmentNumber: { type: String, required: true, trim: true, uppercase: true, index: true },
    courseName: { type: String, required: true, trim: true },
    examinationName: { type: String, required: true, trim: true, maxlength: 150 },
    examinationDate: { type: Date, required: true },
    subjects: {
      type: [SubjectSchema],
      validate: { validator: (v: unknown[]) => v.length > 0, message: "At least one subject is required" },
    },
    // Calculated on the server — never trusted from the client
    totalMaxMarks: { type: Number, required: true },
    totalObtainedMarks: { type: Number, required: true },
    percentage: { type: Number, required: true },
    grade: { type: String, required: true },
    result: { type: String, enum: ["Pass", "Fail"], required: true },
    issueDate: { type: Date, required: true },
  },
  { timestamps: true },
);

MarksheetSchema.index({ student: 1, examinationName: 1 }, { unique: true });
MarksheetSchema.index({ studentName: 1 });

export type MarksheetDoc = InferSchemaType<typeof MarksheetSchema>;
const Marksheet = (models.Marksheet as Model<MarksheetDoc>) || model<MarksheetDoc>("Marksheet", MarksheetSchema);
export default Marksheet;
