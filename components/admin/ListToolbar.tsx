"use client";

import { Search, X } from "lucide-react";
import { Input, Select } from "@/components/ui/Form";

export type FilterDef = { value: string; onChange: (v: string) => void; label: string; options: readonly string[] };

export function ListToolbar({ search, onSearch, placeholder, filters = [] }: { search: string; onSearch: (v: string) => void; placeholder: string; filters?: FilterDef[] }) {
  return (
    <div className="flex flex-col gap-3 border-b border-ivory-300 p-4 sm:flex-row">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-charcoal-500" />
        <Input value={search} onChange={(e) => onSearch(e.target.value)} placeholder={placeholder} className="pl-11 pr-10" aria-label="Search" />
        {search && (
          <button onClick={() => onSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-charcoal-500 hover:bg-ivory-200" aria-label="Clear search">
            <X className="size-4" />
          </button>
        )}
      </div>
      {filters.map((f) => (
        <Select key={f.label} value={f.value} onChange={(e) => f.onChange(e.target.value)} aria-label={f.label} className="sm:w-48">
          <option value="">{f.label}</option>
          {f.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </Select>
      ))}
    </div>
  );
}

/** The full table — tablets and larger. On phones each list shows <MobileList> cards instead. */
export function TableWrap({ children }: { children: React.ReactNode }) {
  return <div className="hidden overflow-x-auto md:block">{children}</div>;
}

/** Card list shown instead of the table on phones (below the md breakpoint). */
export function MobileList({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y divide-ivory-300 md:hidden">{children}</ul>;
}

/** One phone card: a header (title + badge), label/value rows, and an action bar. */
export function MobileCard({ title, subtitle, badge, rows, actions, highlight }: { title: React.ReactNode; subtitle?: React.ReactNode; badge?: React.ReactNode; rows: [string, React.ReactNode][]; actions: React.ReactNode; highlight?: boolean }) {
  return (
    <li className={highlight ? "bg-amber-50/40 p-4" : "p-4"}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-medium text-charcoal-900">{title}</div>
          {subtitle && <div className="mt-0.5 text-xs text-charcoal-500">{subtitle}</div>}
        </div>
        {badge && <div className="shrink-0">{badge}</div>}
      </div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-xs uppercase tracking-wider text-charcoal-500">{label}</dt>
            <dd className="min-w-0 break-words text-charcoal-900">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="-mx-2 mt-3 flex flex-wrap items-center gap-1 border-t border-ivory-300 pt-2">{actions}</div>
    </li>
  );
}

/** Icon buttons in tables are 32px; on phone cards they get a 44px tap area. */
export const mobileAction = "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 text-sm text-charcoal-700 hover:bg-ivory-200";

export const th = "px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-charcoal-500 whitespace-nowrap";
export const td = "px-4 py-3.5 align-middle text-sm";
