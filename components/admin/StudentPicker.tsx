"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronsUpDown, Loader2, Search } from "lucide-react";
import { apiFetch } from "@/lib/client-api";
import { useDebounce } from "@/hooks/useDebounce";
import type { Paginated, StudentDTO } from "@/types";
import { cn } from "@/utils/cn";

export type PickedStudent = Pick<StudentDTO, "id" | "fullName" | "enrollmentNumber" | "courseName" | "studentId"> & Partial<Pick<StudentDTO, "gender" | "fatherName">>;

/** Searchable student selector backed by the students API. */
export function StudentPicker({ value, onChange, error }: { value: PickedStudent | null; onChange: (s: PickedStudent | null) => void; error?: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<StudentDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const debounced = useDebounce(query, 250);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setLoading(true);
    apiFetch<Paginated<StudentDTO>>(`/api/admin/students?pageSize=8&search=${encodeURIComponent(debounced)}`, { signal: controller.signal })
      .then((d) => setResults(d.items))
      .catch(() => {})
      .finally(() => !controller.signal.aborted && setLoading(false));
    return () => controller.abort();
  }, [debounced, open]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={!!error}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-ivory-300 bg-white px-4 py-2 text-left text-sm aria-[invalid=true]:border-red-400"
      >
        {value ? (
          <span>
            <span className="block font-medium text-charcoal-900">{value.fullName}</span>
            <span className="block text-xs text-charcoal-500">
              {value.enrollmentNumber} · {value.courseName}
            </span>
          </span>
        ) : (
          <span className="text-charcoal-500/70">Select a student…</span>
        )}
        <ChevronsUpDown className="size-4 shrink-0 text-charcoal-500" />
      </button>
      {open && (
        <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-xl border border-ivory-300 bg-white shadow-xl">
          <div className="relative border-b border-ivory-300">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-charcoal-500" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, roll no. or student ID"
              className="h-11 w-full bg-transparent pl-10 pr-4 text-sm outline-none"
            />
          </div>
          <ul role="listbox" className="max-h-72 overflow-y-auto py-1">
            {loading && (
              <li className="flex items-center gap-2 px-4 py-3 text-sm text-charcoal-500">
                <Loader2 className="size-4 animate-spin" /> Searching…
              </li>
            )}
            {!loading && results.length === 0 && <li className="px-4 py-3 text-sm text-charcoal-500">No students found.</li>}
            {!loading &&
              results.map((s) => (
                <li key={s.id} role="option" aria-selected={value?.id === s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ id: s.id, fullName: s.fullName, enrollmentNumber: s.enrollmentNumber, courseName: s.courseName, studentId: s.studentId, gender: s.gender, fatherName: s.fatherName });
                      setOpen(false);
                    }}
                    className={cn("flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-ivory-100", value?.id === s.id && "bg-burgundy-50")}
                  >
                    <span>
                      <span className="block text-sm font-medium">{s.fullName}</span>
                      <span className="block text-xs text-charcoal-500">
                        {s.enrollmentNumber} · {s.courseName} · {s.status}
                      </span>
                    </span>
                    {value?.id === s.id && <Check className="size-4 text-burgundy-700" />}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
