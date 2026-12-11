"use client";

import Link from "next/link";
import { useState } from "react";
import { Award, Download, ExternalLink, Pencil, RotateCcw, ShieldOff, Trash2 } from "lucide-react";
import { useAdminList } from "@/hooks/useAdminList";
import { apiFetch } from "@/lib/client-api";
import type { CertificateDTO } from "@/types";
import { formatDate } from "@/utils/format";
import { Alert, Badge, EmptyState, Spinner } from "@/components/ui/Feedback";
import { Pagination } from "@/components/ui/Pagination";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, Textarea } from "@/components/ui/Form";
import { useToast } from "@/components/ui/Toast";
import { ListToolbar, MobileCard, MobileList, TableWrap, mobileAction, td, th } from "./ListToolbar";

const iconBtn = "rounded-lg p-2 text-charcoal-500 hover:bg-ivory-200 hover:text-burgundy-700";

export function CertificatesTable() {
  const list = useAdminList<CertificateDTO>("/api/admin/certificates");
  const toast = useToast();
  const [toDelete, setToDelete] = useState<CertificateDTO | null>(null);
  const [toRevoke, setToRevoke] = useState<CertificateDTO | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const setStatus = async (c: CertificateDTO, status: "Valid" | "Revoked", why?: string) => {
    setBusy(true);
    try {
      await apiFetch(`/api/admin/certificates/${c.id}/status`, { method: "PATCH", json: { status, reason: why || undefined } });
      toast.success(status === "Revoked" ? `${c.certificateId} revoked` : `${c.certificateId} restored to valid`);
      setToRevoke(null);
      setReason("");
      list.reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await apiFetch(`/api/admin/certificates/${toDelete.id}`, { method: "DELETE" });
      toast.success(`${toDelete.certificateId} deleted`);
      setToDelete(null);
      list.reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card-lux overflow-hidden">
      <ListToolbar
        search={list.search}
        onSearch={list.setSearch}
        placeholder="Search by certificate ID, student name, roll no. or course"
        filters={[{ label: "All statuses", value: list.status, onChange: list.setStatus, options: ["Valid", "Revoked"] }]}
      />
      {list.error && <Alert tone="error" className="m-4">{list.error}</Alert>}
      {list.loading && !list.data ? (
        <Spinner label="Loading certificates…" />
      ) : list.data && list.data.items.length === 0 ? (
        <EmptyState
          icon={<Award className="size-6" />}
          title={list.search || list.status ? "No matching certificates" : "No certificates yet"}
          description={list.search || list.status ? "Try a different search or filter." : "Issue a certificate to a student who has completed a course."}
          action={!list.search && <ButtonLink href="/admin/certificates/new" size="sm">Create certificate</ButtonLink>}
        />
      ) : (
        list.data && (
          <div className={list.loading ? "opacity-60 transition" : "transition"}>
            <TableWrap>
              <table className="w-full min-w-[900px]">
                <thead className="bg-ivory-100">
                  <tr>
                    <th className={th}>Certificate ID</th>
                    <th className={th}>Student</th>
                    <th className={th}>Course</th>
                    <th className={th}>Completed</th>
                    <th className={th}>Issued</th>
                    <th className={th}>Status</th>
                    <th className={`${th} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-300">
                  {list.data.items.map((c) => (
                    <tr key={c.id} className="hover:bg-ivory-100/60">
                      <td className={`${td} font-mono text-xs`}>{c.certificateId}</td>
                      <td className={td}>
                        <Link href={`/admin/students/${c.student}`} className="font-medium hover:text-burgundy-700">
                          {c.studentName}
                        </Link>
                        <span className="block font-mono text-xs text-charcoal-500">{c.enrollmentNumber}</span>
                      </td>
                      <td className={td}>
                        {c.courseName}
                        {c.template === "Internship" && (
                          <span className="ml-2 inline-block rounded-full bg-gold-100 px-2 py-0.5 align-middle text-[0.65rem] font-semibold uppercase tracking-wider text-gold-700">Internship</span>
                        )}
                      </td>
                      <td className={`${td} whitespace-nowrap`}>{formatDate(c.completionDate)}</td>
                      <td className={`${td} whitespace-nowrap`}>{formatDate(c.issueDate)}</td>
                      <td className={td}>
                        <Badge>{c.status}</Badge>
                      </td>
                      <td className={`${td} text-right`}>
                        <div className="inline-flex gap-0.5">
                          <a href={`/api/admin/certificates/${c.id}/pdf`} className={iconBtn} title="Download PDF" aria-label="Download PDF">
                            <Download className="size-4" />
                          </a>
                          <a href={`/certificate?id=${c.certificateId}`} target="_blank" rel="noreferrer" className={iconBtn} title="Open public verification page" aria-label="Open verification page">
                            <ExternalLink className="size-4" />
                          </a>
                          <Link href={`/admin/certificates/${c.id}/edit`} className={iconBtn} title="Edit" aria-label="Edit">
                            <Pencil className="size-4" />
                          </Link>
                          {c.status === "Valid" ? (
                            <button onClick={() => setToRevoke(c)} className="rounded-lg p-2 text-charcoal-500 hover:bg-amber-50 hover:text-amber-700" title="Revoke" aria-label="Revoke">
                              <ShieldOff className="size-4" />
                            </button>
                          ) : (
                            <button onClick={() => setStatus(c, "Valid")} disabled={busy} className="rounded-lg p-2 text-charcoal-500 hover:bg-emerald-50 hover:text-emerald-700" title="Restore to valid" aria-label="Restore">
                              <RotateCcw className="size-4" />
                            </button>
                          )}
                          <button onClick={() => setToDelete(c)} className="rounded-lg p-2 text-charcoal-500 hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete">
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <MobileList>
              {list.data.items.map((c) => (
                <MobileCard
                  key={c.id}
                  title={
                    <Link href={`/admin/students/${c.student}`} className="hover:text-burgundy-700">
                      {c.studentName}
                    </Link>
                  }
                  subtitle={<span className="font-mono">{c.certificateId}</span>}
                  badge={<Badge>{c.status}</Badge>}
                  rows={[
                    [c.template === "Internship" ? "Internship" : "Course", c.courseName],
                    ["Roll No.", <span key="r" className="font-mono text-xs">{c.enrollmentNumber}</span>],
                    ["Completed", formatDate(c.completionDate)],
                    ["Issued", formatDate(c.issueDate)],
                  ]}
                  actions={
                    <>
                      <a href={`/api/admin/certificates/${c.id}/pdf`} className={mobileAction}>
                        <Download className="size-4" /> PDF
                      </a>
                      <Link href={`/admin/certificates/${c.id}/edit`} className={mobileAction}>
                        <Pencil className="size-4" /> Edit
                      </Link>
                      <a href={`/certificate?id=${c.certificateId}`} target="_blank" rel="noreferrer" className={mobileAction} aria-label="Open verification page">
                        <ExternalLink className="size-4" />
                      </a>
                      {c.status === "Valid" ? (
                        <button onClick={() => setToRevoke(c)} className={`${mobileAction} hover:bg-amber-50 hover:text-amber-700`} aria-label="Revoke">
                          <ShieldOff className="size-4" />
                        </button>
                      ) : (
                        <button onClick={() => setStatus(c, "Valid")} disabled={busy} className={`${mobileAction} hover:bg-emerald-50 hover:text-emerald-700`} aria-label="Restore">
                          <RotateCcw className="size-4" />
                        </button>
                      )}
                      <button onClick={() => setToDelete(c)} className={`${mobileAction} ml-auto text-red-700 hover:bg-red-50`} aria-label="Delete">
                        <Trash2 className="size-4" />
                      </button>
                    </>
                  }
                />
              ))}
            </MobileList>
            <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} pageSize={list.data.pageSize} onChange={list.setPage} />
          </div>
        )
      )}

      <Modal
        open={!!toRevoke}
        onClose={() => !busy && setToRevoke(null)}
        title="Revoke certificate?"
        description={toRevoke ? `${toRevoke.certificateId} · ${toRevoke.studentName}` : undefined}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setToRevoke(null)} disabled={busy}>
              Cancel
            </Button>
            <Button variant="danger" loading={busy} onClick={() => toRevoke && setStatus(toRevoke, "Revoked", reason)}>
              Revoke
            </Button>
          </>
        }
      >
        <p className="text-sm text-charcoal-700">The public verification page will show this certificate as revoked and downloads will be disabled. You can restore it later.</p>
        <Field label="Reason (internal, optional)" htmlFor="revoke-reason" className="mt-4">
          <Textarea id="revoke-reason" rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={busy}
        title="Delete certificate?"
        message={
          <>
            Permanently delete <strong>{toDelete?.certificateId}</strong> for {toDelete?.studentName}? It will no longer verify on the website. To keep a record, consider revoking instead.
          </>
        }
      />
    </div>
  );
}
