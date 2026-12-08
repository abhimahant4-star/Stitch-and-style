import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/**
 * Images uploaded from the admin panel when Cloudinary is not configured.
 * Stored in MongoDB (already resized and re-encoded, so well under the 16 MB document limit)
 * and served publicly from /api/media/<id>.<ext>.
 */
const MediaSchema = new Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true, enum: ["image/jpeg", "image/png", "image/webp"] },
    size: { type: Number, required: true },
    width: { type: Number },
    height: { type: Number },
    folder: { type: String, trim: true, maxlength: 30, default: "general" },
  },
  { timestamps: true },
);

export type MediaDoc = InferSchemaType<typeof MediaSchema>;
const Media = (models.Media as Model<MediaDoc>) || model<MediaDoc>("Media", MediaSchema);
export default Media;
