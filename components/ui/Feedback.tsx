import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, XCircle } from "lucide-react";
import { cn } from "@/utils/cn";

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3 py-10 text-charcoal-500", className)} role="status">
      <Loader2 className="size-5 animate-spin text-burgundy-600" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {icon && <div className="mb-4 grid size-14 place-items-center rounded-full bg-burgundy-50 text-burgundy-600">{icon}</div>}
      <h3 className="font-serif text-xl text-charcoal-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-charcoal-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const alertStyles = {
  success: { cls: "border-emerald-200 bg-emerald-50 text-emerald-800", Icon: CheckCircle2 },
  error: { cls: "border-red-200 bg-red-50 text-red-800", Icon: XCircle },
  warning: { cls: "border-amber-200 bg-amber-50 text-amber-900", Icon: AlertCircle },
  info: { cls: "border-burgundy-100 bg-burgundy-50 text-burgundy-900", Icon: Info },
};

export function Alert({ tone = "info", title, children, className }: { tone?: keyof typeof alertStyles; title?: string; children?: ReactNode; className?: string }) {
  const { cls, Icon } = alertStyles[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-xl border px-4 py-3 text-sm", cls, className)}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && "mt-0.5 opacity-90")}>{children}</div>}
      </div>
    </div>
  );
}

const badgeTones: Record<string, string> = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Valid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Pass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Converted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Completed: "bg-sky-50 text-sky-700 ring-sky-200",
  Contacted: "bg-sky-50 text-sky-700 ring-sky-200",
  New: "bg-amber-50 text-amber-800 ring-amber-200",
  Inactive: "bg-stone-100 text-stone-600 ring-stone-200",
  Closed: "bg-stone-100 text-stone-600 ring-stone-200",
  Revoked: "bg-red-50 text-red-700 ring-red-200",
  Fail: "bg-red-50 text-red-700 ring-red-200",
};

export function Badge({ children, tone, className }: { children: ReactNode; tone?: string; className?: string }) {
  const key = tone ?? (typeof children === "string" ? children : "");
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", badgeTones[key] ?? "bg-ivory-200 text-charcoal-700 ring-ivory-300", className)}>
      {children}
    </span>
  );
}
