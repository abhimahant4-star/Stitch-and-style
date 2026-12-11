"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Eye, FileSpreadsheet, Pencil, Trash2 } from "lucide-react";
import { useAdminList } from "@/hooks/useAdminList";
import { apiFetch } from "@/lib/client-api";
import type { MarksheetDTO } from "@/types";
import { formatDate } from "@/utils/format";
import { Alert, Badge, EmptyState, Spinner } from "@/components/ui/Feedback";
import { Pagination } from "@/components/ui/Pagination";
import { ConfirmDialog } from "@/components/ui/Modal";
import { ButtonLink } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { ListToolbar, MobileCard, MobileList, TableWrap, mobileAction, td, th } from "./ListToolbar";

const iconBtn = "rounded-lg p-2 text-charcoal-500 hover:bg-ivory-200 hover:text-burgundy-700";

export function MarksheetsTable() {
  const list = useAdminList<MarksheetDTO>("/api/admin/marksheets");
  const toast = useToast();
  const [toDelete, setToDelete] = useState<MarksheetDTO | null>(null);
  const [busy, setBusy] = useState(false);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await apiFetch(`/api/admin/marksheets/${toDelete.id}`, { method: "DELETE" });
      toast.success(`${toDelete.marksheetId} deleted`);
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
        placeholder="Search by marksheet ID, student, roll no. or exam"
        filters={[{ label: "All results", value: list.status, onChange: list.setStatus, options: ["Pass", "Fail"] }]}
      />
      {list.error && <Alert tone="error" className="m-4">{list.error}</Alert>}
      {list.loading && !list.data ? (
        <Spinner label="Loading marksheets…" />
      ) : list.data && list.data.items.length === 0 ? (
        <EmptyState
          icon={<FileSpreadsheet className="size-6" />}
          title={list.search || list.status ? "No matching marksheets" : "No marksheets yet"}
          description={list.search || list.status ? "Try a different search or filter." : "Create a marksheet with subject-wise marks — totals and grades are calculated automatically."}
          action={!list.search && <ButtonLink href="/admin/marksheets/new" size="sm">Create marksheet</ButtonLink>}
        />
      ) : (
        list.data && (
          <div className={list.loading ? "opacity-60 transition" : "transition"}>
            <TableWrap>
              <table className="w-full min-w-[900px]">
                <thead className="bg-ivory-100">
                  <tr>
                    <th className={th}>Marksheet ID</th>
                    <th className={th}>Student</th>
                    <th className={th}>Examination</th>
                    <th className={th}>Marks</th>
                    <th className={th}>Grade</th>
                    <th className={th}>Result</th>
                    <th className={`${th} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-300">
                  {list.data.items.map((m) => (
                    <tr key={m.id} className="hover:bg-ivory-100/60">
                      <td className={`${td} font-mono text-xs`}>{m.marksheetId}</td>
                      <td className={td}>
                        <Link href={`/admin/students/${m.student}`} className="font-medium hover:text-burgundy-700">
                          {m.studentName}
                        </Link>
                        <span className="block font-mono text-xs text-charcoal-500">{m.enrollmentNumber}</span>
                      </td>
                      <td className={td}>
                        {m.examinationName}
                        <span className="block text-xs text-charcoal-500">{formatDate(m.examinationDate)}</span>
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        {m.totalObtainedMarks}/{m.totalMaxMarks}
                        <span className="block text-xs text-charcoal-500">{m.percentage.toFixed(2)}%</span>
                      </td>
                      <td className={`${td} font-semibold`}>{m.grade}</td>
                      <td className={td}>
                        <Badge>{m.result}</Badge>
                      </td>
                      <td className={`${td} text-right`}>
                        <div className="inline-flex gap-0.5">
                          <Link href={`/admin/marksheets/${m.id}`} className={iconBtn} title="View / print" aria-label="View">
                            <Eye className="size-4" />
                          </Link>
                          <a href={`/api/admin/marksheets/${m.id}/pdf`} className={iconBtn} title="Download PDF" aria-label="Download PDF">
                            <Download className="size-4" />
                          </a>
                          <Link href={`/admin/marksheets/${m.id}/edit`} className={iconBtn} title="Edit" aria-label="Edit">
                            <Pencil className="size-4" />
                          </Link>
                          <button onClick={() => setToDelete(m)} className="rounded-lg p-2 text-charcoal-500 hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete">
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
              {list.data.items.map((m) => (
                <MobileCard
                  key={m.id}
                  title={
                    <Link href={`/admin/students/${m.student}`} className="hover:text-burgundy-700">
                      {m.studentName}
                    </Link>
                  }
                  subtitle={<span className="font-mono">{m.marksheetId}</span>}
                  badge={<Badge>{m.result}</Badge>}
                  rows={[
                    ["Exam", <span key="e">{m.examinationName} <span className="text-xs text-charcoal-500">· {formatDate(m.examinationDate)}</span></span>],
                    ["Marks", `${m.totalObtainedMarks}/${m.totalMaxMarks} (${m.percentage.toFixed(2)}%)`],
                    ["Grade", <span key="g" className="font-semibold">{m.grade}</span>],
                  ]}
                  actions={
                    <>
                      <Link href={`/admin/marksheets/${m.id}`} className={mobileAction}>
                        <Eye className="size-4" /> View
                      </Link>
                      <a href={`/api/admin/marksheets/${m.id}/pdf`} className={mobileAction}>
                        <Download className="size-4" /> PDF
                      </a>
                      <Link href={`/admin/marksheets/${m.id}/edit`} className={mobileAction}>
                        <Pencil className="size-4" /> Edit
                      </Link>
                      <button onClick={() => setToDelete(m)} className={`${mobileAction} ml-auto text-red-700 hover:bg-red-50`} aria-label="Delete">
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
      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={busy}
        title="Delete marksheet?"
        message={
          <>
            Permanently delete <strong>{toDelete?.marksheetId}</strong> ({toDelete?.examinationName}) for {toDelete?.studentName}? It will no longer be available on the website.
          </>
        }
      />
    </div>
  );
}
