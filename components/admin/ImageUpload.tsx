"use client";

import { useRef, useState } from "react";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { apiFetch } from "@/lib/client-api";
import { Input } from "@/components/ui/Form";
import { cn } from "@/utils/cn";

/** Image field: upload (to Cloudinary if configured, otherwise stored in the database) or paste a URL. */
export function ImageUpload({
  value,
  onChange,
  folder = "general",
  shape = "square",
  error,
}: {
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
  shape?: "square" | "circle" | "wide";
  error?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setUploadError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setUploadError("Only JPG, PNG or WebP images");
    if (file.size > 5 * 1024 * 1024) return setUploadError("Image must be 5 MB or smaller");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const { url } = await apiFetch<{ url: string }>("/api/admin/upload", { method: "POST", body: fd });
      onChange(url);
    } catch (e) {
      setUploadError((e as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div
        className={cn(
          "relative grid shrink-0 place-items-center overflow-hidden border border-dashed border-ivory-300 bg-ivory-100 text-charcoal-500",
          shape === "circle" ? "size-24 rounded-full" : shape === "wide" ? "h-24 w-40 rounded-xl" : "size-24 rounded-xl",
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Preview" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <ImageIcon className="size-6" />
        )}
        {uploading && (
          <div className="absolute inset-0 grid place-items-center bg-white/70">
            <Loader2 className="size-5 animate-spin text-burgundy-700" />
          </div>
        )}
      </div>
      <div className="flex-1 space-y-2">
        <div className="flex gap-2">
          <Input value={value ?? ""} onChange={(e) => onChange(e.target.value.trim())} placeholder="https://… or upload" aria-invalid={!!error} />
          {value && (
            <button type="button" onClick={() => onChange("")} className="grid size-11 shrink-0 place-items-center rounded-xl border border-ivory-300 bg-white text-charcoal-500 hover:text-red-600" aria-label="Remove image">
              <X className="size-4" />
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="inline-flex items-center gap-2 text-sm font-medium text-burgundy-700 hover:underline disabled:opacity-50">
          <Upload className="size-4" /> {uploading ? "Uploading…" : "Upload image"}
        </button>
        {(uploadError || error) && <p className="text-xs text-red-600">{uploadError || error}</p>}
      </div>
    </div>
  );
}
