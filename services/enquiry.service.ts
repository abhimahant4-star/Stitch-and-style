import "server-only";
import type { QueryFilter } from "mongoose";
import { connectDB } from "@/lib/db";
import { ApiError, escapeRegex } from "@/lib/api";
import { serialize } from "@/lib/serialize";
import Enquiry, { type EnquiryDoc } from "@/models/Enquiry";
import type { ContactInput } from "@/lib/validations/enquiry";
import type { EnquiryDTO, EnquiryStatus, Paginated } from "@/types";
import { pageMeta, type ListParams } from "./pagination";

export async function createEnquiry(input: ContactInput, ip: string) {
  await connectDB();
  const { website: _hp, ...data } = input;
  // Prevent accidental double submissions: same email + message within 10 minutes
  const recent = await Enquiry.findOne({
    email: data.email.toLowerCase(),
    message: data.message,
    createdAt: { $gte: new Date(Date.now() - 10 * 60 * 1000) },
  }).lean();
  if (recent) return;
  await Enquiry.create({ ...data, ip });
}

export async function listEnquiries(params: ListParams): Promise<Paginated<EnquiryDTO>> {
  await connectDB();
  const { search, status, page = 1, pageSize = 10 } = params;
  const filter: QueryFilter<EnquiryDoc> = {};
  if (status && ["New", "Contacted", "Converted", "Closed"].includes(status)) filter.status = status as EnquiryStatus;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { subject: rx }];
  }
  const [items, total] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Enquiry.countDocuments(filter),
  ]);
  return { items: serialize<EnquiryDTO[]>(items), ...pageMeta(total, page, pageSize) };
}

export async function updateEnquiry(id: string, data: { status: EnquiryStatus; notes?: string }) {
  await connectDB();
  const doc = await Enquiry.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after", runValidators: true }).lean();
  if (!doc) throw new ApiError(404, "Enquiry not found");
  return serialize<EnquiryDTO>(doc);
}

export async function deleteEnquiry(id: string) {
  await connectDB();
  const res = await Enquiry.findByIdAndDelete(id);
  if (!res) throw new ApiError(404, "Enquiry not found");
}
