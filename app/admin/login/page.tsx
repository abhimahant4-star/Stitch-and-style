import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";
import { SiteImage } from "@/components/website/SiteImage";
import { Logo } from "@/components/website/Logo";
import { IMAGES } from "@/lib/constants";

export const metadata: Metadata = { title: "Admin Login" };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const session = await getSession().catch(() => null);
  if (session) redirect("/admin/dashboard");
  const { next } = await searchParams;
  const safeNext = typeof next === "string" && next.startsWith("/admin/") && !next.startsWith("//") ? next : "/admin/dashboard";

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-burgundy-950 lg:block">
        <SiteImage src={IMAGES.studioTraining} alt="" fill sizes="50vw" className="object-cover opacity-50" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950 via-burgundy-950/40 to-transparent" />
        <div className="absolute inset-x-12 bottom-12">
          <Logo name="Stitch and Style" light />
          <p className="mt-6 max-w-md font-serif text-4xl leading-tight text-ivory-50">
            Manage students, certificates and your boutique — <em className="text-gold-300">beautifully.</em>
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-ivory-100 px-6 py-16">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo name="Stitch and Style" />
          </div>
          <p className="eyebrow mt-10 lg:mt-0">Admin panel</p>
          <h1 className="mt-3 text-4xl">Welcome back</h1>
          <p className="mt-2 text-sm text-charcoal-500">Sign in with your administrator account to continue.</p>
          <LoginForm next={safeNext} />
        </div>
      </div>
    </div>
  );
}
