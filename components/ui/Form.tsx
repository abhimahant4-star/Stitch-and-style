import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/utils/cn";

const control =
  "w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-charcoal-900 placeholder:text-charcoal-500/60 transition focus:border-burgundy-500 focus:outline-none focus:ring-4 focus:ring-burgundy-100 disabled:bg-ivory-100 disabled:text-charcoal-500 aria-[invalid=true]:border-red-400 aria-[invalid=true]:ring-red-100";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  className,
  children,
}: {
  label?: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label htmlFor={htmlFor} className="block text-[0.8rem] font-medium text-charcoal-700">
          {label}
          {required && <span className="ml-0.5 text-burgundy-600">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-charcoal-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-28 resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(control, "h-11 appearance-none bg-[length:16px] bg-[right_0.9rem_center] bg-no-repeat pr-10", className)}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b1f36' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
      {...props}
    >
      {children}
    </select>
  );
}
