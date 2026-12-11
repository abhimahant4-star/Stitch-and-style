"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Pencil, Trash2, Users } from "lucide-react";
import { useAdminList } from "@/hooks/useAdminList";
import { apiFetch } from "@/lib/client-api";
import type { StudentDTO } from "@/types";
import { formatDate, initials } from "@/utils/format";
import { Alert, Badge, EmptyState, Spinner } from "@/components/ui/Feedback";
import { Pagination } from "@/components/ui/Pagination";
import { ConfirmDialog } from "@/components/ui/Modal";
import { ButtonLink } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { ListToolbar, MobileCard, MobileList, TableWrap, mobileAction, td, th } from "./ListToolbar";

export function StudentsTable() {
  const list = useAdminList<StudentDTO>("/api/admin/students");
  const toast = useToast();
  const [courses, setCourses] = useState<string[]>([]);
  const [toDelete, setToDelete] = useState<StudentDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    apiFetch<string[]>("/api/admin/students/courses").then(setCourses).catch(() => {});
  }, []);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/students/${toDelete.id}`, { method: "DELETE" });
      toast.success(`${toDelete.fullName} was deleted`);
      setToDelete(null);
      list.reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="card-lux overflow-hidden">
      <ListToolbar
        search={list.search}
        onSearch={list.setSearch}
        placeholder="Search by name, roll no., student ID or phone"
        filters={[
          { label: "All statuses", value: list.status, onChange: list.setStatus, options: ["Active", "Completed", "Inactive"] },
          { label: "All courses", value: list.course, onChange: list.setCourse, options: courses },
        ]}
      />
      {list.error && <Alert tone="error" className="m-4">{list.error}</Alert>}
      {list.loading && !list.data ? (
        <Spinner label="Loading students…" />
      ) : list.data && list.data.items.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          title={list.search || list.status || list.course ? "No matching students" : "No students yet"}
          description={list.search || list.status || list.course ? "Try a different search or filter." : "Add your first student to begin issuing certificates and marksheets."}
          action={!list.search && <ButtonLink href="/admin/students/new" size="sm">Add student</ButtonLink>}
        />
      ) : (
        list.data && (
          <div className={list.loading ? "opacity-60 transition" : "transition"}>
            <TableWrap>
              <table className="w-full min-w-[820px]">
                <thead className="bg-ivory-100">
                  <tr>
                    <th className={th}>Student</th>
                    <th className={th}>Roll No.</th>
                    <th className={th}>Course</th>
                    <th className={th}>Phone</th>
                    <th className={th}>Admission</th>
                    <th className={th}>Status</th>
                    <th className={`${th} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-300">
                  {list.data.items.map((s) => (
                    <tr key={s.id} className="hover:bg-ivory-100/60">
                      <td className={td}>
                        <Link href={`/admin/students/${s.id}`} className="flex items-center gap-3">
                          {s.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={s.photoUrl} alt="" className="size-9 rounded-full object-cover" />
                          ) : (
                            <span className="grid size-9 place-items-center rounded-full bg-burgundy-100 text-xs font-medium text-burgundy-800">{initials(s.fullName)}</span>
                          )}
                          <span>
                            <span className="block whitespace-nowrap font-medium text-charcoal-900 hover:text-burgundy-700">{s.fullName}</span>
                            <span className="block whitespace-nowrap font-mono text-xs text-charcoal-500">{s.studentId}</span>
                          </span>
                        </Link>
                      </td>
                      <td className={`${td} font-mono text-xs`}>{s.enrollmentNumber}</td>
                      <td className={td}>{s.courseName}</td>
                      <td className={td}>{s.phone}</td>
                      <td className={`${td} whitespace-nowrap`}>{formatDate(s.admissionDate)}</td>
                      <td className={td}>
                        <Badge>{s.status}</Badge>
                      </td>
                      <td className={`${td} text-right`}>
                        <div className="inline-flex gap-1">
                          <Link href={`/admin/students/${s.id}`} className="rounded-lg p-2 text-charcoal-500 hover:bg-ivory-200 hover:text-burgundy-700" title="View profile" aria-label={`View ${s.fullName}`}>
                            <Eye className="size-4" />
                          </Link>
                          <Link href={`/admin/students/${s.id}/edit`} className="rounded-lg p-2 text-charcoal-500 hover:bg-ivory-200 hover:text-burgundy-700" title="Edit" aria-label={`Edit ${s.fullName}`}>
                            <Pencil className="size-4" />
                          </Link>
                          <button onClick={() => setToDelete(s)} className="rounded-lg p-2 text-charcoal-500 hover:bg-red-50 hover:text-red-600" title="Delete" aria-label={`Delete ${s.fullName}`}>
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
              {list.data.items.map((s) => (
                <MobileCard
                  key={s.id}
                  title={
                    <Link href={`/admin/students/${s.id}`} className="flex items-center gap-3">
                      {s.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={s.photoUrl} alt="" className="size-10 shrink-0 rounded-full object-cover" />
                      ) : (
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-burgundy-100 text-xs font-medium text-burgundy-800">{initials(s.fullName)}</span>
                      )}
                      <span className="min-w-0">
                        <span className="block truncate">{s.fullName}</span>
                        <span className="block font-mono text-xs font-normal text-charcoal-500">{s.enrollmentNumber}</span>
                      </span>
                    </Link>
                  }
                  badge={<Badge>{s.status}</Badge>}
                  rows={[
                    ["Course", s.courseName],
                    ["Phone", <a key="p" href={`tel:${s.phone}`} className="text-burgundy-700">{s.phone}</a>],
                    ["Admission", formatDate(s.admissionDate)],
                  ]}
                  actions={
                    <>
                      <Link href={`/admin/students/${s.id}`} className={mobileAction}>
                        <Eye className="size-4" /> View
                      </Link>
                      <Link href={`/admin/students/${s.id}/edit`} className={mobileAction}>
                        <Pencil className="size-4" /> Edit
                      </Link>
                      <button onClick={() => setToDelete(s)} className={`${mobileAction} ml-auto text-red-700 hover:bg-red-50`} aria-label={`Delete ${s.fullName}`}>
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
        loading={deleting}
        title="Delete student?"
        message={
          <>
            This will permanently delete <strong>{toDelete?.fullName}</strong> ({toDelete?.enrollmentNumber}). Students with certificates or marksheets cannot be deleted until those records are removed.
          </>
        }
      />
    </div>
  );
}
