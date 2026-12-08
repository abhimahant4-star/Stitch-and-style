"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/client-api";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

/** Generic delete button with confirmation, used on detail pages. */
export function DeleteButton({ endpoint, redirectTo, title, message, successMessage }: { endpoint: string; redirectTo: string; title: string; message: React.ReactNode; successMessage: string }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const onConfirm = async () => {
    setLoading(true);
    try {
      await apiFetch(endpoint, { method: "DELETE" });
      toast.success(successMessage);
      router.replace(redirectTo);
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
      setLoading(false);
      setOpen(false);
    }
  };

  return (
    <>
      <Button variant="ghost" size="sm" className="text-red-700 hover:bg-red-50 hover:text-red-800" onClick={() => setOpen(true)} icon={<Trash2 className="size-4" />}>
        Delete
      </Button>
      <ConfirmDialog open={open} onClose={() => setOpen(false)} onConfirm={onConfirm} loading={loading} title={title} message={message} />
    </>
  );
}
