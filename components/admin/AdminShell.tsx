"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, ExternalLink, FileSpreadsheet, Inbox, LayoutDashboard, LogOut, Menu, Settings, Users, X } from "lucide-react";
import { ADMIN_NAV } from "@/lib/constants";
import { apiFetch } from "@/lib/client-api";
import { initials } from "@/utils/format";
import { cn } from "@/utils/cn";
import { Logo } from "@/components/website/Logo";

const ICONS = { LayoutDashboard, Users, Award, FileSpreadsheet, Inbox, Settings } as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {ADMIN_NAV.map((item) => {
        const Icon = ICONS[item.icon];
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition",
                active ? "bg-ivory-50/10 text-ivory-50" : "text-ivory-200/70 hover:bg-ivory-50/5 hover:text-ivory-50",
              )}
            >
              <Icon className={cn("size-[18px]", active ? "text-gold-300" : "")} strokeWidth={1.7} />
              {item.label}
              {active && <span className="ml-auto size-1.5 rounded-full bg-gold-400" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function AdminShell({ user, children }: { user: { name: string; email: string }; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const logout = async () => {
    setLoggingOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-burgundy-950 px-4 py-6">
      <Link href="/admin/dashboard" className="px-2">
        <Logo name="Stitch and Style" light />
      </Link>
      <p className="mt-10 px-4 text-[0.65rem] uppercase tracking-[0.25em] text-ivory-200/40">Manage</p>
      <nav className="mt-3 flex-1" aria-label="Admin">
        <NavLinks onNavigate={() => setOpen(false)} />
      </nav>
      <Link href="/" target="_blank" className="mb-3 flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-ivory-200/70 hover:bg-ivory-50/5 hover:text-ivory-50">
        <ExternalLink className="size-[18px]" strokeWidth={1.7} /> View website
      </Link>
      <div className="flex items-center gap-3 rounded-xl border border-ivory-50/10 p-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-400 font-serif text-burgundy-950">{initials(user.name || "A")}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-ivory-50">{user.name}</p>
          <p className="truncate text-xs text-ivory-200/50">{user.email}</p>
        </div>
        <button onClick={logout} disabled={loggingOut} className="rounded-lg p-2 text-ivory-200/70 hover:bg-ivory-50/10 hover:text-ivory-50" aria-label="Log out" title="Log out">
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block no-print">{sidebar}</aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden no-print">
            <motion.div className="absolute inset-0 bg-burgundy-950/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside className="absolute inset-y-0 left-0 w-72" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "tween", duration: 0.25 }}>
              {sidebar}
              <button onClick={() => setOpen(false)} className="absolute right-3 top-5 rounded-lg p-2 text-ivory-200" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ivory-300 bg-ivory-50/85 px-4 backdrop-blur-xl lg:hidden no-print">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-burgundy-800" aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <span className="font-serif text-xl text-burgundy-800">Stitch &amp; Style Admin</span>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
