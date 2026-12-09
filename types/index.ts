export type StudentStatus = "Active" | "Completed" | "Inactive";
export type CertificateStatus = "Valid" | "Revoked";
export type EnquiryStatus = "New" | "Contacted" | "Converted" | "Closed";

export type StudentDTO = {
  id: string;
  studentId: string;
  fullName: string;
  fatherName: string;
  motherName?: string;
  phone: string;
  email?: string;
  address: string;
  dateOfBirth?: string;
  gender?: "Female" | "Male" | "Other";
  courseName: string;
  enrollmentNumber: string;
  admissionDate: string;
  courseDuration: string;
  photoUrl?: string;
  status: StudentStatus;
  createdAt: string;
  updatedAt: string;
};

export type CertificateDTO = {
  id: string;
  certificateId: string;
  student: string;
  studentId: string;
  studentName: string;
  courseName: string;
  enrollmentNumber: string;
  completionDate: string;
  issueDate: string;
  grade?: string;
  relation?: "Son" | "Daughter" | "Wife";
  guardianName?: string;
  duration?: string;
  session?: string;
  status: CertificateStatus;
  template: "Signature" | "Institute" | "Classic" | "Modern";
  revokedAt?: string;
  revokedReason?: string;
  createdAt: string;
  updatedAt: string;
};

export type SubjectDTO = { name: string; maxMarks: number; obtainedMarks: number };

export type MarksheetDTO = {
  id: string;
  marksheetId: string;
  student: string;
  studentId: string;
  studentName: string;
  fatherName?: string;
  enrollmentNumber: string;
  courseName: string;
  examinationName: string;
  examinationDate: string;
  subjects: SubjectDTO[];
  totalMaxMarks: number;
  totalObtainedMarks: number;
  percentage: number;
  grade: string;
  result: "Pass" | "Fail";
  issueDate: string;
  createdAt: string;
  updatedAt: string;
};

export type EnquiryDTO = {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type Paginated<T> = { items: T[]; total: number; page: number; pageSize: number; totalPages: number };

/** Fields the public verification API is allowed to expose. */
export type PublicCertificate = Pick<
  CertificateDTO,
  "certificateId" | "studentName" | "courseName" | "enrollmentNumber" | "completionDate" | "issueDate" | "grade" | "duration" | "session" | "relation" | "status" | "template"
> & {
  /** Guardian's name with all but the first letter of each word hidden, e.g. "G•••••• S••••". */
  guardianMasked?: string;
};

export type PublicMarksheet = Omit<MarksheetDTO, "id" | "student" | "studentId" | "createdAt" | "updatedAt">;

export type SiteSettings = {
  academyName: string;
  tagline?: string;
  logoUrl?: string;
  stampUrl?: string;
  phone?: string;
  altPhone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  mapEmbedUrl?: string;
  certificateSignatory?: string;
  /** e.g. "Registered firm · Classification year 2025–26 · Registered on 08/08/2025" */
  registration?: string;
  gstin?: string;
  /** e.g. "ISO 9001:2015" */
  isoStandard?: string;
  isoCertificateNumber?: string;
  isoValidUntil?: string;
  /** MSME Udyam registration, e.g. UDYAM-HP-10-0016335 */
  udyamNumber?: string;
  /** Certificate of Registration of Societies, e.g. HPCD-34995 */
  societyRegNumber?: string;
  /** One note per line, shown under the fee structure. */
  feeNotes?: string;
  businessHours: { day: string; hours: string }[];
  social: { instagram?: string; facebook?: string; youtube?: string; pinterest?: string };
  hero: { title?: string; subtitle?: string; image?: string };
  about: {
    intro?: string;
    story?: string;
    mission?: string;
    vision?: string;
    approach?: string;
    boutique?: string;
    image?: string;
  };
  stats: { value: string; label: string }[];
  courses: { title: string; duration?: string; level?: string; fee?: string; feePlan?: string; description?: string; image?: string }[];
  testimonials: { name: string; role?: string; quote: string }[];
  achievements: { title: string; description?: string; image?: string }[];
  gallery: string[];
};

export type ApiResponse<T> = { success: true; data: T } | { success: false; message: string; details?: unknown };
