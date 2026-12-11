"use client";

import { useState } from "react";
import { Eye, Inbox, Mail, Phone, Trash2 } from "lucide-react";
import { useAdminList } from "@/hooks/useAdminList";
import { apiFetch } from "@/lib/client-api";
import type { EnquiryDTO, EnquiryStatus } from "@/types";
import { formatDate, whatsappLink } from "@/utils/format";
import { Alert, Badge, EmptyState, Spinner } from "@/components/ui/Feedback";
import { Pagination } from "@/components/ui/Pagination";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field, Select, Textarea } from "@/components/ui/Form";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";
import { useToast } from "@/components/ui/Toast";
import { ListToolbar, MobileCard, MobileList, TableWrap, mobileAction, td, th } from "./ListToolbar";

const STATUSES: EnquiryStatus[] = ["New", "Contacted", "Converted", "Closed"];

export function EnquiriesManager() {
  const list = useAdminList<EnquiryDTO>("/api/admin/enquiries");
  const toast = useToast();
  const [viewing, setViewing] = useState<EnquiryDTO | null>(null);
  const [draft, setDraft] = useState<{ status: EnquiryStatus; notes: string }>({ status: "New", notes: "" });
  const [toDelete, setToDelete] = useState<EnquiryDTO | null>(null);
  const [busy, setBusy] = useState(false);

  const open = (e: EnquiryDTO) => {
    setViewing(e);
    setDraft({ status: e.status, notes: e.notes ?? "" });
  };

  const quickStatus = async (e: EnquiryDTO, status: EnquiryStatus) => {
    try {
      await apiFetch(`/api/admin/enquiries/${e.id}`, { method: "PATCH", json: { status, notes: e.notes } });
      toast.success(`Marked as ${status}`);
      list.reload();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const save = async () => {
    if (!viewing) return;
    setBusy(true);
    try {
      await apiFetch(`/api/admin/enquiries/${viewing.id}`, { method: "PATCH", json: draft });
      toast.success("Enquiry updated");
      setViewing(null);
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
      await apiFetch(`/api/admin/enquiries/${toDelete.id}`, { method: "DELETE" });
      toast.success("Enquiry deleted");
      setToDelete(null);
      setViewing(null);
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
        placeholder="Search by name, email, phone or subject"
        filters={[{ label: "All statuses", value: list.status, onChange: list.setStatus, options: STATUSES }]}
      />
      {list.error && <Alert tone="error" className="m-4">{list.error}</Alert>}
      {list.loading && !list.data ? (
        <Spinner label="Loading enquiries…" />
      ) : list.data && list.data.items.length === 0 ? (
        <EmptyState icon={<Inbox className="size-6" />} title={list.search || list.status ? "No matching enquiries" : "No enquiries yet"} description="Messages sent from the website contact form will appear here." />
      ) : (
        list.data && (
          <div className={list.loading ? "opacity-60 transition" : "transition"}>
            <TableWrap>
              <table className="w-full min-w-[860px]">
                <thead className="bg-ivory-100">
                  <tr>
                    <th className={th}>From</th>
                    <th className={th}>Subject</th>
                    <th className={th}>Received</th>
                    <th className={th}>Status</th>
                    <th className={`${th} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-300">
                  {list.data.items.map((e) => (
                    <tr key={e.id} className={e.status === "New" ? "bg-amber-50/30 hover:bg-ivory-100/60" : "hover:bg-ivory-100/60"}>
                      <td className={td}>
                        <span className="block font-medium">{e.name}</span>
                        <span className="block text-xs text-charcoal-500">
                          {e.email} · {e.phone}
                        </span>
                      </td>
                      <td className={td}>
                        <button onClick={() => open(e)} className="text-left hover:text-burgundy-700">
                          <span className="block max-w-xs truncate font-medium">{e.subject}</span>
                          <span className="block max-w-xs truncate text-xs text-charcoal-500">{e.message}</span>
                        </button>
                      </td>
                      <td className={`${td} whitespace-nowrap`}>{formatDate(e.createdAt)}</td>
                      <td className={td}>
                        <Select value={e.status} onChange={(ev) => quickStatus(e, ev.target.value as EnquiryStatus)} className="h-9 w-36 py-1 text-xs" aria-label="Change status">
                          {STATUSES.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </Select>
                      </td>
                      <td className={`${td} text-right`}>
                        <div className="inline-flex gap-0.5">
                          <button onClick={() => open(e)} className="rounded-lg p-2 text-charcoal-500 hover:bg-ivory-200 hover:text-burgundy-700" title="View details" aria-label="View details">
                            <Eye className="size-4" />
                          </button>
                          <button onClick={() => setToDelete(e)} className="rounded-lg p-2 text-charcoal-500 hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete">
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
              {list.data.items.map((e) => (
                <MobileCard
                  key={e.id}
                  highlight={e.status === "New"}
                  title={
                    <button onClick={() => open(e)} className="text-left hover:text-burgundy-700">
                      {e.subject}
                    </button>
                  }
                  subtitle={`${e.name} · ${formatDate(e.createdAt)}`}
                  rows={[
                    ["Phone", <a key="p" href={`tel:${e.phone}`} className="text-burgundy-700">{e.phone}</a>],
                    ["Email", <a key="m" href={`mailto:${e.email}`} className="break-all text-burgundy-700">{e.email}</a>],
                    ["Message", <span key="msg" className="line-clamp-2">{e.message}</span>],
                  ]}
                  actions={
                    <>
                      <Select value={e.status} onChange={(ev) => quickStatus(e, ev.target.value as EnquiryStatus)} className="h-11 w-40 py-1 text-sm" aria-label="Change status">
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </Select>
                      <button onClick={() => open(e)} className={mobileAction}>
                        <Eye className="size-4" /> View
                      </button>
                      <button onClick={() => setToDelete(e)} className={`${mobileAction} ml-auto text-red-700 hover:bg-red-50`} aria-label="Delete">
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
        open={!!viewing}
        onClose={() => !busy && setViewing(null)}
        title={viewing?.subject ?? "Enquiry"}
        description={viewing ? `Received ${formatDate(viewing.createdAt, { dateStyle: "medium", timeStyle: "short" } as Intl.DateTimeFormatOptions)}` : undefined}
        size="lg"
        footer={
          <>
            <Button variant="ghost" className="mr-auto text-red-700 hover:bg-red-50" onClick={() => viewing && setToDelete(viewing)} icon={<Trash2 className="size-4" />}>
              Delete
            </Button>
            <Button variant="ghost" onClick={() => setViewing(null)} disabled={busy}>
              Close
            </Button>
            <Button onClick={save} loading={busy}>
              Save
            </Button>
          </>
        }
      >
        {viewing && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-serif text-2xl">{viewing.name}</span>
              <Badge>{viewing.status}</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:${viewing.phone}`} className="inline-flex items-center gap-2 rounded-full border border-ivory-300 px-3 py-1.5 text-sm hover:border-burgundy-300">
                <Phone className="size-4 text-burgundy-700" /> {viewing.phone}
              </a>
              <a href={whatsappLink(viewing.phone)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-ivory-300 px-3 py-1.5 text-sm hover:border-burgundy-300">
                <WhatsAppIcon className="size-4 text-[#25D366]" /> WhatsApp
              </a>
              <a href={`mailto:${viewing.email}?subject=${encodeURIComponent(`Re: ${viewing.subject}`)}`} className="inline-flex items-center gap-2 rounded-full border border-ivory-300 px-3 py-1.5 text-sm hover:border-burgundy-300">
                <Mail className="size-4 text-burgundy-700" /> {viewing.email}
              </a>
            </div>
            <div className="whitespace-pre-wrap rounded-xl bg-ivory-100 p-4 text-sm leading-relaxed text-charcoal-700">{viewing.message}</div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Status" htmlFor="enq-status">
                <Select id="enq-status" value={draft.status} onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as EnquiryStatus }))}>
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Internal notes" htmlFor="enq-notes" className="sm:col-span-2">
                <Textarea id="enq-notes" rows={3} maxLength={2000} value={draft.notes} onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))} placeholder="e.g. Called on Monday, interested in the diploma course" />
              </Field>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={confirmDelete} loading={busy} title="Delete enquiry?" message={<>Permanently delete the enquiry from <strong>{toDelete?.name}</strong>?</>} />
    </div>
  );
}
