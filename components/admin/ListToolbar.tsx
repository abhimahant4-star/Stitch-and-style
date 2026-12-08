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

export function TableWrap({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto">{children}</div>;
}

export const th = "px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-charcoal-500 whitespace-nowrap";
export const td = "px-4 py-3.5 align-middle text-sm";
