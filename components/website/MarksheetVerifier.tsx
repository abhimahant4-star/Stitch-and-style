"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, FileSearch, Printer, Search } from "lucide-react";
import { apiFetch, ClientApiError } from "@/lib/client-api";
import type { PublicMarksheet, SiteSettings } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Form";
import { Alert } from "@/components/ui/Feedback";
import { cn } from "@/utils/cn";
import { MarksheetView } from "./MarksheetView";

type State = { kind: "idle" } | { kind: "loading" } | { kind: "found"; sheets: PublicMarksheet[] } | { kind: "notfound" } | { kind: "error"; message: string };

export function MarksheetVerifier({ initialQuery, settings }: { initialQuery?: string; settings: Pick<SiteSettings, "academyName" | "tagline" | "address" | "phone" | "email"> }) {
  const [value, setValue] = useState(initialQuery ?? "");
  const [inputError, setInputError] = useState<string | null>(null);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [active, setActive] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);

  const search = async (raw: string) => {
    const q = raw.trim().toUpperCase();
    if (q.length < 3) return setInputError("Please enter a Marksheet ID or Roll Number");
    if (!/^[A-Z0-9/-]+$/.test(q)) return setInputError("Only letters, numbers, - and / are allowed");
    setInputError(null);
    setState({ kind: "loading" });
    try {
      const sheets = await apiFetch<PublicMarksheet[]>(`/api/verify/marksheet?q=${encodeURIComponent(q)}`);
      setActive(0);
      setState({ kind: "found", sheets });
      const url = new URL(window.location.href);
      url.searchParams.set("q", q);
      window.history.replaceState(null, "", url);
    } catch (e) {
      if (e instanceof ClientApiError && e.status === 404) setState({ kind: "notfound" });
      else setState({ kind: "error", message: (e as Error).message });
    }
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  useEffect(() => {
    if (initialQuery) void search(initialQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sheet = state.kind === "found" ? state.sheets[active] : undefined;

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void search(value);
        }}
        className="card-lux mx-auto max-w-2xl p-6 sm:p-8 no-print"
        noValidate
      >
        <label htmlFor="marksheet-q" className="block font-serif text-2xl">
          Find your marksheet
        </label>
        <p className="mt-1 text-sm text-charcoal-500">Search using your Marksheet ID (e.g. SSA-MS-2026-P9X3RT) or Roll Number.</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Input
            id="marksheet-q"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Marksheet ID or Roll No."
            className="h-12 flex-1 font-mono uppercase tracking-wider"
            aria-invalid={!!inputError}
            autoComplete="off"
            spellCheck={false}
          />
          <Button type="submit" size="lg" loading={state.kind === "loading"} icon={<Search className="size-4" />}>
            Search
          </Button>
        </div>
        {inputError && <p className="mt-2 text-xs text-red-600">{inputError}</p>}
      </form>

      <div ref={resultRef} className="mx-auto mt-12 max-w-4xl scroll-mt-28">
        <AnimatePresence mode="wait">
          {state.kind === "notfound" && (
            <motion.div key="nf" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card-lux mx-auto flex max-w-2xl flex-col items-center p-10 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-red-50 text-red-600">
                <FileSearch className="size-8" />
              </span>
              <h2 className="mt-5 text-3xl">Marksheet Not Found</h2>
              <p className="mt-2 max-w-md text-sm text-charcoal-500">No marksheet matches this ID or roll number. Please check and try again, or contact the academy.</p>
            </motion.div>
          )}
          {state.kind === "error" && (
            <motion.div key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto max-w-2xl">
              <Alert tone="error" title="Search failed">
                {state.message}
              </Alert>
            </motion.div>
          )}
          {state.kind === "found" && sheet && (
            <motion.div key="found" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {state.sheets.length > 1 && (
                <div className="mb-6 flex flex-wrap gap-2 no-print" role="tablist" aria-label="Examinations">
                  {state.sheets.map((s, i) => (
                    <button
                      key={s.marksheetId}
                      role="tab"
                      aria-selected={i === active}
                      onClick={() => setActive(i)}
                      className={cn(
                        "rounded-full border px-4 py-2 text-sm transition",
                        i === active ? "border-burgundy-700 bg-burgundy-700 text-ivory-50" : "border-ivory-300 bg-white hover:border-burgundy-300",
                      )}
                    >
                      {s.examinationName}
                    </button>
                  ))}
                </div>
              )}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 no-print">
                <Alert tone="success" className="flex-1">
                  Marksheet found — issued by {settings.academyName}. This record is read-only.
                </Alert>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => window.print()} icon={<Printer className="size-4" />}>
                    Print Marksheet
                  </Button>
                  <a
                    href={`/api/marksheets/${encodeURIComponent(sheet.marksheetId)}/pdf`}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-burgundy-700 px-6 text-sm font-medium text-ivory-50 transition hover:bg-burgundy-800"
                  >
                    <Download className="size-4" /> Download PDF
                  </a>
                </div>
              </div>
              <MarksheetView sheet={sheet} settings={settings} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
