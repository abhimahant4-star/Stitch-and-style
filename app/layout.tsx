import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const jost = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Stitch and Style Academy and Boutique",
    template: "%s | Stitch and Style Academy and Boutique",
  },
  description:
    "Sewing, tailoring and fashion design courses with a custom-stitching boutique in Shubhkhera, Paonta Sahib (Sirmour, Himachal Pradesh). Certified courses from 3 months to 1 year, easy instalments, and online certificate and marksheet verification.",
  openGraph: { type: "website", siteName: "Stitch and Style Academy and Boutique" },
};

export const viewport: Viewport = { themeColor: "#6b1f36" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
