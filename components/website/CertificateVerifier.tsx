"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Download, Search, ShieldAlert, ShieldX } from "lucide-react";
import { apiFetch, ClientApiError } from "@/lib/client-api";
import type { PublicCertificate } from "@/types";
import { formatDate } from "@/utils/format";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Form";
import { Alert, Badge } from "@/components/ui/Feedback";
import { CertificatePreview, type CertCredentials } from "./CertificatePreview";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "found"; cert: PublicCertificate }
  | { kind: "notfound" }
  | { kind: "error"; message: string };

export function CertificateVerifier({ initialId, academyName, tagline, credentials }: { initialId?: string; academyName: string; tagline?: string; credentials?: CertCredentials }) {
  const [value, setValue] = useState(initialId ?? "");
  const [inputError, setInputError] = useState<string | null>(null);
  const [state, setState] = useState<State>({ kind: "idle" });
  const resultRef = useRef<HTMLDivElement>(null);

  const verify = async (raw: string) => {
    const id = raw.trim().toUpperCase();
    if (id.length < 4) return setInputError("Please enter a valid Certificate ID");
    if (!/^[A-Z0-9-]+$/.test(id)) return setInputError("Certificate ID can contain only letters, numbers and hyphens");
    setInputError(null);
    setState({ kind: "loading" });
    try {
      const cert = await apiFetch<PublicCertificate>(`/api/verify/certificate?id=${encodeURIComponent(id)}`);
      setState({ kind: "found", cert });
      const url = new URL(window.location.href);
      url.searchParams.set("id", id);
      window.history.replaceState(null, "", url);
    } catch (e) {
      if (e instanceof ClientApiError && e.status === 404) setState({ kind: "notfound" });
      else setState({ kind: "error", message: (e as Error).message });
    }
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  useEffect(() => {
    if (initialId) void verify(initialId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void verify(value);
        }}
        className="card-lux mx-auto max-w-2xl p-6 sm:p-8"
        noValidate
      >
        <label htmlFor="certificate-id" className="block font-serif text-2xl">
          Enter Certificate ID
        </label>
        <p className="mt-1 text-sm text-charcoal-500">You&apos;ll find it at the bottom-left of the certificate, e.g. SSA-CERT-2026-7KQ4XM</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Input
            id="certificate-id"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="SSA-CERT-XXXX-XXXXXX"
            className="h-12 flex-1 font-mono uppercase tracking-wider"
            aria-invalid={!!inputError}
            autoComplete="off"
            spellCheck={false}
          />
          <Button type="submit" size="lg" loading={state.kind === "loading"} icon={<Search className="size-4" />}>
            Verify
          </Button>
        </div>
        {inputError && <p className="mt-2 text-xs text-red-600">{inputError}</p>}
      </form>

      <div ref={resultRef} className="mx-auto mt-12 max-w-5xl scroll-mt-28">
        <AnimatePresence mode="wait">
          {state.kind === "notfound" && (
            <motion.div key="nf" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="card-lux mx-auto flex max-w-2xl flex-col items-center p-10 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-red-50 text-red-600">
                  <ShieldX className="size-8" />
                </span>
                <h2 className="mt-5 text-3xl">Certificate Not Found</h2>
                <p className="mt-2 max-w-md text-sm text-charcoal-500">
                  We couldn&apos;t find a certificate with this ID. Please check the ID and try again, or contact the academy for help.
                </p>
              </div>
            </motion.div>
          )}
          {state.kind === "error" && (
            <motion.div key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto max-w-2xl">
              <Alert tone="error" title="Verification failed">
                {state.message}
              </Alert>
            </motion.div>
          )}
          {state.kind === "found" && (
            <motion.div key={state.cert.certificateId} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {state.cert.status === "Valid" ? (
                <Alert tone="success" title="Certificate Verified Successfully" className="mx-auto mb-8 max-w-2xl">
                  This certificate is authentic and was issued by {academyName}.
                </Alert>
              ) : (
                <Alert tone="error" title="Certificate Revoked" className="mx-auto mb-8 max-w-2xl">
                  This certificate has been revoked by the academy and is no longer valid.
                </Alert>
              )}
              <div className="grid gap-8 lg:grid-cols-5">
                <div className="card-lux p-6 lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl">Certificate details</h2>
                    {state.cert.status === "Valid" ? (
                      <BadgeCheck className="size-6 text-emerald-600" />
                    ) : (
                      <ShieldAlert className="size-6 text-red-600" />
                    )}
                  </div>
                  <dl className="mt-5 divide-y divide-ivory-300 text-sm">
                    {[
                      ["Student Name", state.cert.studentName],
                      ["Certificate ID", state.cert.certificateId],
                      ["Course Name", state.cert.courseName],
                      ["Roll Number", state.cert.enrollmentNumber],
                      ["Completion Date", formatDate(state.cert.completionDate)],
                      ["Issue Date", formatDate(state.cert.issueDate)],
                      ...(state.cert.grade ? [["Grade", state.cert.grade]] : []),
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 py-3">
                        <dt className="text-charcoal-500">{k}</dt>
                        <dd className="text-right font-medium text-charcoal-900">{v}</dd>
                      </div>
                    ))}
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-charcoal-500">Certificate Status</dt>
                      <dd>
                        <Badge>{state.cert.status}</Badge>
                      </dd>
                    </div>
                  </dl>
                  {state.cert.status === "Valid" && (
                    <a
                      href={`/api/certificates/${encodeURIComponent(state.cert.certificateId)}/pdf`}
                      className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-burgundy-700 text-sm font-medium text-ivory-50 transition hover:bg-burgundy-800"
                    >
                      <Download className="size-4" /> Download Certificate
                    </a>
                  )}
                </div>
                <div className="lg:col-span-3">
                  <p className="eyebrow mb-3">Certificate preview</p>
                  <CertificatePreview cert={state.cert} academyName={academyName} tagline={tagline} credentials={credentials} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
