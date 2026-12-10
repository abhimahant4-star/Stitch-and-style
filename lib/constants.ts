import type { SiteSettings } from "@/types";

const img = (name: string) => `/images/academy/${name}.jpg`;

/** The academy logo (transparent PNG). Replaceable from Admin → Website Settings → Logo. */
export const BRAND_LOGO = "/images/brand/logo.png";

/** The live website. Printed on certificates/marksheets when NEXT_PUBLIC_SITE_URL is a local address. */
export const PUBLIC_SITE_URL = "https://stitch-and-style-academy.vercel.app";

/** Real photos of the academy (in /public/images/academy). Any of these can be replaced from Admin → Website Settings. */
export const IMAGES = {
  sewingClass: img("sewing-class"),
  studioTraining: img("studio-training"),
  classGroup: img("class-group"),
  classTeaBreak: img("class-tea-break"),
  storefront: img("boutique-storefront"),
  certificateCeremony: img("certificate-ceremony"),
  annualFunction: img("annual-function"),
  annualFunction2: img("annual-function-2"),
  functionGroup: img("function-group"),
  celebrationDance: img("celebration-dance"),
  studentsEthnicWear: img("students-ethnic-wear"),
  studentsWithGifts: img("students-with-gifts"),
  classGroup2: img("class-group-2"),
  annualFunction3: img("annual-function-3"),
  annualFunction4: img("annual-function-4"),
  annualFunction5: img("annual-function-5"),
  functionGroup2: img("function-group-2"),
};

/** Roll numbers are issued as ROLL_PREFIX + sequence, starting at ROLL_START (SIFT151, SIFT152, …). */
export const ROLL_PREFIX = "SIFT";
export const ROLL_START = 151;

/** Skills taught across the courses (from the studio's course banner). */
export const MASTER_CLASSES = [
  "Beginner to advanced level",
  "All types of frock design",
  "The ultimate blouse master class",
  "Kurti design and sewing",
  "All types of bottom design",
  "Designing necklines and sleeves",
  "Pattern making",
  "Boutique training",
];

export const ADMIN_NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/admin/students", label: "Students", icon: "Users" },
  { href: "/admin/certificates", label: "Certificates", icon: "Award" },
  { href: "/admin/marksheets", label: "Marksheets", icon: "FileSpreadsheet" },
  { href: "/admin/enquiries", label: "Enquiries", icon: "Inbox" },
  { href: "/admin/settings", label: "Website Settings", icon: "Settings" },
] as const;

export const PUBLIC_NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/gallery", label: "Gallery" },
  { href: "/certificate", label: "Verify Certificate" },
  { href: "/marksheet", label: "Marksheet" },
  { href: "/contact", label: "Contact" },
] as const;

/**
 * Initial content written to MongoDB the first time settings are read.
 * After that, MongoDB is the source of truth and the admin edits everything from the dashboard.
 */
export const DEFAULT_SETTINGS: SiteSettings = {
  academyName: "Stitch and Style Academy and Boutique",
  tagline: "Create · Design · Style",
  logoUrl: BRAND_LOGO,
  stampUrl: "",
  phone: "+91 70189 31622",
  altPhone: "+91 85807 64297",
  whatsapp: "+91 70189 31622",
  email: "stitchandstyle335@gmail.com",
  address: "Vill. Shubhkhera, Near Degree College Road, Paonta Sahib, Distt. Sirmour, Himachal Pradesh – 173025",
  mapEmbedUrl: "",
  certificateSignatory: "Director, Stitch and Style Academy and Boutique",
  registration: "Registered firm · Classification year 2025–26 · Registered on 08/08/2025",
  gstin: "02HHSPS8717N1ZB",
  isoStandard: "ISO 9001:2015",
  isoCertificateNumber: "E20251239547",
  isoValidUntil: "26/12/2028",
  udyamNumber: "UDYAM-HP-10-0016335",
  societyRegNumber: "HPCD-34995",
  feeNotes: [
    "Registration / admission fee: ₹500 (one-time, included in the total fees)",
    "Course materials: basic notes provided for practicals",
    "Payment modes: Cash, UPI (Google Pay / PhonePe), Bank Transfer",
  ].join("\n"),
  businessHours: [{ day: "Monday – Saturday", hours: "Call for batch timings" }],
  social: { instagram: "", facebook: "", youtube: "", pinterest: "" },
  hero: {
    title: "Learn stitching & fashion design in Paonta Sahib.",
    subtitle:
      "Certified sewing, tailoring and fashion design courses — from a 3-month basic course to a 1-year advanced diploma — with hands-on training in our own boutique studio.",
    image: IMAGES.sewingClass,
  },
  about: {
    intro:
      "Stitch and Style Academy and Boutique is a fashion institute and boutique in Vill. Shubhkhera, Paonta Sahib (Distt. Sirmour, Himachal Pradesh). Students learn sewing, tailoring and fashion design on real machines in our studio, and our boutique stitches custom outfits for clients.",
    story:
      "Stitch and Style brings a fashion institute and a working boutique under one roof. Our courses cover everything from basic sewing to advanced fashion design, and students practise on the same kinds of garments our boutique makes for clients — suits, kurtis, frocks, blouses and bottoms. Every batch is celebrated together, from the first stitch to certificate day.",
    mission:
      "To make professional sewing and fashion education practical, affordable and confidence-building — so every student leaves with a skill they can earn from.",
    vision:
      "To be the most trusted name for fashion training and custom tailoring in Paonta Sahib and the Sirmour region, known for craftsmanship, honesty and the success of our students.",
    approach:
      "Hands-on batches from beginner to advanced level. Students start with machine handling and measurements, then learn pattern making, cutting and stitching — frocks, kurtis, blouses, bottoms, necklines and sleeves — with every step checked by the trainer.",
    boutique:
      "Our boutique stitches custom suits, kurtis, blouses, lehengas and occasion wear, along with alterations — each piece made to the client's measurements.",
    image: IMAGES.studioTraining,
  },
  stats: [
    { value: "4", label: "Certified courses" },
    { value: "3–12", label: "Months of training" },
    { value: "₹500", label: "One-time registration" },
    { value: "2025", label: "Registered firm" },
  ],
  courses: [
    {
      title: "Certificate in Basic Sewing & Tailoring",
      duration: "3 months",
      level: "Certificate",
      fee: "₹5,000",
      feePlan: "At admission: ₹2,000\nAfter 1 month: ₹3,000",
      description: "Machine handling, measurements, basic cutting and stitching of everyday garments — the ideal start for beginners.",
      image: IMAGES.sewingClass,
    },
    {
      title: "Diploma in Stitching & Tailoring (DST)",
      duration: "6 months",
      level: "Diploma",
      fee: "₹12,000",
      feePlan: "At admission: ₹1,000\nBalance in easy monthly instalments",
      description: "Complete stitching and tailoring — suits, kurtis, frocks, bottoms and blouses, with pattern drafting, necklines, sleeves and finishing.",
      image: IMAGES.classGroup,
    },
    {
      title: "Advanced Diploma in Fashion Design & Tailoring",
      duration: "1 year",
      level: "Advanced Diploma",
      fee: "₹20,000",
      feePlan: "At admission: ₹3,000\nBalance in instalments every 3 months",
      description: "Fashion design, pattern making, the blouse master class and boutique-level finishing — for students who want to design professionally.",
      image: IMAGES.studentsEthnicWear,
    },
    {
      title: "Boutique Management Course",
      duration: "3 months",
      level: "Certificate",
      fee: "₹8,000",
      feePlan: "At admission: ₹5,000\nAfter 1 month: ₹3,000",
      description: "Learn to run a boutique — client measurements, order handling, pricing, fabric sourcing and finishing standards.",
      image: IMAGES.storefront,
    },
    {
      title: "Training Course in Fashion Designing and Tailoring",
      level: "Training",
      description: "Hands-on training in fashion designing and tailoring — measurements, pattern drafting, cutting and stitching of garments in our studio.",
      image: IMAGES.studioTraining,
    },
    {
      title: "Diploma in Fashion Designing (DFT)",
      level: "Diploma",
      description: "Diploma training in fashion designing — design, pattern making, garment construction and finishing for students who want to design professionally.",
      image: IMAGES.classGroup2,
    },
  ],
  testimonials: [],
  achievements: [
    {
      title: "Celebrating together",
      description: "Students and mentors celebrating at the Stitch and Style function, dressed in their festive best.",
      image: IMAGES.annualFunction,
    },
    {
      title: "Certificate ceremonies",
      description: "Every student who completes a course receives a certificate that anyone can verify on this website.",
      image: IMAGES.certificateCeremony,
    },
    {
      title: "Hands-on studio training",
      description: "Students practise on industrial and domestic sewing machines from the very first class.",
      image: IMAGES.studioTraining,
    },
  ],
  gallery: [
    IMAGES.functionGroup,
    IMAGES.studentsEthnicWear,
    IMAGES.celebrationDance,
    IMAGES.classGroup,
    IMAGES.studioTraining,
    IMAGES.studentsWithGifts,
    IMAGES.annualFunction2,
    IMAGES.classTeaBreak,
    IMAGES.certificateCeremony,
    IMAGES.storefront,
    IMAGES.sewingClass,
    IMAGES.annualFunction,
    IMAGES.functionGroup2,
    IMAGES.classGroup2,
    IMAGES.annualFunction3,
    IMAGES.annualFunction4,
    IMAGES.annualFunction5,
  ],
};
