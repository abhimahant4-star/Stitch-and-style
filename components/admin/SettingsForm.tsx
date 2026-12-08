"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useFieldArray, useForm, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save, Trash2 } from "lucide-react";
import { settingsSchema, type SettingsInput } from "@/lib/validations/settings";
import { apiFetch } from "@/lib/client-api";
import type { SiteSettings } from "@/types";
import { cn } from "@/utils/cn";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Form";
import { Alert } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Toast";
import { ImageUpload } from "./ImageUpload";

const TABS = [
  { id: "general", label: "General", keys: ["academyName", "tagline", "logoUrl", "stampUrl", "certificateSignatory", "registration", "gstin", "isoStandard", "isoCertificateNumber", "isoValidUntil", "udyamNumber", "societyRegNumber"] },
  { id: "contact", label: "Contact & Social", keys: ["phone", "altPhone", "whatsapp", "email", "address", "mapEmbedUrl", "businessHours", "social"] },
  { id: "home", label: "Homepage", keys: ["hero", "stats"] },
  { id: "about", label: "About", keys: ["about"] },
  { id: "courses", label: "Courses", keys: ["courses", "feeNotes"] },
  { id: "testimonials", label: "Testimonials", keys: ["testimonials"] },
  { id: "achievements", label: "Achievements", keys: ["achievements"] },
  { id: "gallery", label: "Gallery", keys: ["gallery"] },
] as const;

type TabId = (typeof TABS)[number]["id"];

function toForm(s: SiteSettings): SettingsInput {
  return {
    academyName: s.academyName ?? "",
    tagline: s.tagline ?? "",
    logoUrl: s.logoUrl ?? "",
    stampUrl: s.stampUrl ?? "",
    phone: s.phone ?? "",
    altPhone: s.altPhone ?? "",
    whatsapp: s.whatsapp ?? "",
    email: s.email ?? "",
    address: s.address ?? "",
    mapEmbedUrl: s.mapEmbedUrl ?? "",
    certificateSignatory: s.certificateSignatory ?? "",
    registration: s.registration ?? "",
    gstin: s.gstin ?? "",
    isoStandard: s.isoStandard ?? "",
    isoCertificateNumber: s.isoCertificateNumber ?? "",
    isoValidUntil: s.isoValidUntil ?? "",
    udyamNumber: s.udyamNumber ?? "",
    societyRegNumber: s.societyRegNumber ?? "",
    feeNotes: s.feeNotes ?? "",
    businessHours: s.businessHours ?? [],
    social: { instagram: s.social?.instagram ?? "", facebook: s.social?.facebook ?? "", youtube: s.social?.youtube ?? "", pinterest: s.social?.pinterest ?? "" },
    hero: { title: s.hero?.title ?? "", subtitle: s.hero?.subtitle ?? "", image: s.hero?.image ?? "" },
    about: {
      intro: s.about?.intro ?? "",
      story: s.about?.story ?? "",
      mission: s.about?.mission ?? "",
      vision: s.about?.vision ?? "",
      approach: s.about?.approach ?? "",
      boutique: s.about?.boutique ?? "",
      image: s.about?.image ?? "",
    },
    stats: s.stats ?? [],
    courses: (s.courses ?? []).map((c) => ({ title: c.title, duration: c.duration ?? "", level: c.level ?? "", fee: c.fee ?? "", feePlan: c.feePlan ?? "", description: c.description ?? "", image: c.image ?? "" })),
    testimonials: (s.testimonials ?? []).map((t) => ({ name: t.name, role: t.role ?? "", quote: t.quote })),
    achievements: (s.achievements ?? []).map((a) => ({ title: a.title, description: a.description ?? "", image: a.image ?? "" })),
    gallery: s.gallery ?? [],
  };
}

type SectionProps = { register: UseFormRegister<SettingsInput>; control: Control<SettingsInput>; errors: FieldErrors<SettingsInput> };

function RowCard({ index, onRemove, children }: { index: number; onRemove: () => void; children: React.ReactNode }) {
  return (
    <div className="relative rounded-xl border border-ivory-300 bg-ivory-50 p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">#{index + 1}</span>
        <button type="button" onClick={onRemove} className="rounded-lg p-1.5 text-charcoal-500 hover:bg-red-50 hover:text-red-600" aria-label={`Remove item ${index + 1}`}>
          <Trash2 className="size-4" />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </div>
  );
}

function General({ register, control, errors }: SectionProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Academy name" htmlFor="academyName" error={errors.academyName?.message} required className="sm:col-span-2">
        <Input id="academyName" {...register("academyName")} />
      </Field>
      <Field label="Tagline" htmlFor="tagline" error={errors.tagline?.message} className="sm:col-span-2">
        <Input id="tagline" {...register("tagline")} />
      </Field>
      <Field label="Logo" error={errors.logoUrl?.message} hint="Square PNG or JPG works best. Also used on certificates and marksheets." className="sm:col-span-2">
        <Controller control={control} name="logoUrl" render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} folder="branding" shape="circle" />} />
      </Field>
      <Field label="Official stamp" error={errors.stampUrl?.message} hint="Transparent PNG of the academy stamp. Printed on certificates and marksheets." className="sm:col-span-2">
        <Controller control={control} name="stampUrl" render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} folder="branding" shape="circle" />} />
      </Field>
      <Field label="Certificate signatory" htmlFor="certificateSignatory" error={errors.certificateSignatory?.message} hint="Printed under the signature line on certificates." className="sm:col-span-2">
        <Input id="certificateSignatory" {...register("certificateSignatory")} />
      </Field>
      <Field label="Registration details" htmlFor="registration" error={errors.registration?.message} hint="Shown in the footer, About page and on certificates." className="sm:col-span-2">
        <Input id="registration" placeholder="Registered firm · Classification year 2025–26 · Registered on 08/08/2025" {...register("registration")} />
      </Field>
      <Field label="GSTIN" htmlFor="gstin" error={errors.gstin?.message}>
        <Input id="gstin" className="uppercase" {...register("gstin")} />
      </Field>
      <Field label="Udyam registration no." htmlFor="udyamNumber" error={errors.udyamNumber?.message} hint="MSME registration, e.g. UDYAM-HP-10-0016335">
        <Input id="udyamNumber" className="uppercase" {...register("udyamNumber")} />
      </Field>
      <Field label="Society registration no." htmlFor="societyRegNumber" error={errors.societyRegNumber?.message} hint="Certificate of Registration of Societies, e.g. HPCD-34995">
        <Input id="societyRegNumber" className="uppercase" {...register("societyRegNumber")} />
      </Field>
      <Field label="ISO certification" htmlFor="isoStandard" error={errors.isoStandard?.message} hint="e.g. ISO 9001:2015 — leave blank to hide">
        <Input id="isoStandard" {...register("isoStandard")} />
      </Field>
      <Field label="ISO certificate number" htmlFor="isoCertificateNumber" error={errors.isoCertificateNumber?.message}>
        <Input id="isoCertificateNumber" className="uppercase" {...register("isoCertificateNumber")} />
      </Field>
      <Field label="ISO valid until" htmlFor="isoValidUntil" error={errors.isoValidUntil?.message} hint="e.g. 26/12/2028">
        <Input id="isoValidUntil" {...register("isoValidUntil")} />
      </Field>
    </div>
  );
}

function Contact({ register, control, errors }: SectionProps) {
  const hours = useFieldArray({ control, name: "businessHours" });
  return (
    <div className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone number" htmlFor="phone" error={errors.phone?.message}>
          <Input id="phone" {...register("phone")} />
        </Field>
        <Field label="Second phone number" htmlFor="altPhone" error={errors.altPhone?.message}>
          <Input id="altPhone" {...register("altPhone")} />
        </Field>
        <Field label="WhatsApp number" htmlFor="whatsapp" error={errors.whatsapp?.message} hint="Include country code, e.g. +91 98765 43210">
          <Input id="whatsapp" {...register("whatsapp")} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" {...register("email")} />
        </Field>
        <Field label="Address" htmlFor="address" error={errors.address?.message} className="sm:col-span-2">
          <Textarea id="address" rows={2} className="min-h-16" {...register("address")} />
        </Field>
        <Field label="Google Maps embed URL" htmlFor="mapEmbedUrl" error={errors.mapEmbedUrl?.message} hint="Google Maps → Share → Embed a map → copy the src URL. Leave empty to use the address." className="sm:col-span-2">
          <Input id="mapEmbedUrl" {...register("mapEmbedUrl")} />
        </Field>
      </div>
      <div>
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl">Business hours</h3>
          <Button type="button" size="sm" variant="outline" onClick={() => hours.append({ day: "", hours: "" })} disabled={hours.fields.length >= 10} icon={<Plus className="size-4" />}>
            Add
          </Button>
        </div>
        <div className="mt-3 space-y-2">
          {hours.fields.map((f, i) => (
            <div key={f.id} className="flex gap-2">
              <Input placeholder="Days, e.g. Monday – Friday" aria-label="Days" aria-invalid={!!errors.businessHours?.[i]?.day} {...register(`businessHours.${i}.day`)} />
              <Input placeholder="Hours, e.g. 10 AM – 7 PM" aria-label="Hours" aria-invalid={!!errors.businessHours?.[i]?.hours} {...register(`businessHours.${i}.hours`)} />
              <button type="button" onClick={() => hours.remove(i)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-ivory-300 text-charcoal-500 hover:text-red-600" aria-label="Remove">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-serif text-xl">Social media links</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {(["instagram", "facebook", "youtube", "pinterest"] as const).map((k) => (
            <Field key={k} label={k[0]!.toUpperCase() + k.slice(1)} htmlFor={k} error={errors.social?.[k]?.message}>
              <Input id={k} placeholder="https://" {...register(`social.${k}`)} />
            </Field>
          ))}
        </div>
      </div>
    </div>
  );
}

function Home({ register, control, errors }: SectionProps) {
  const stats = useFieldArray({ control, name: "stats" });
  return (
    <div className="space-y-8">
      <div className="grid gap-5">
        <Field label="Hero title" htmlFor="hero.title" error={errors.hero?.title?.message}>
          <Input id="hero.title" {...register("hero.title")} />
        </Field>
        <Field label="Hero subtitle" htmlFor="hero.subtitle" error={errors.hero?.subtitle?.message}>
          <Textarea id="hero.subtitle" rows={3} {...register("hero.subtitle")} />
        </Field>
        <Field label="Hero banner image" error={errors.hero?.image?.message} hint="Landscape image, at least 1920px wide.">
          <Controller control={control} name="hero.image" render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} folder="banners" shape="wide" />} />
        </Field>
      </div>
      <div>
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl">Highlight numbers</h3>
          <Button type="button" size="sm" variant="outline" onClick={() => stats.append({ value: "", label: "" })} disabled={stats.fields.length >= 6} icon={<Plus className="size-4" />}>
            Add
          </Button>
        </div>
        <p className="text-xs text-charcoal-500">Shown in the hero and achievements section (up to 6).</p>
        <div className="mt-3 space-y-2">
          {stats.fields.map((f, i) => (
            <div key={f.id} className="flex gap-2">
              <Input className="w-32 shrink-0" placeholder="1,200+" aria-label="Value" aria-invalid={!!errors.stats?.[i]?.value} {...register(`stats.${i}.value`)} />
              <Input placeholder="Students trained" aria-label="Label" aria-invalid={!!errors.stats?.[i]?.label} {...register(`stats.${i}.label`)} />
              <button type="button" onClick={() => stats.remove(i)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-ivory-300 text-charcoal-500 hover:text-red-600" aria-label="Remove">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function About({ register, control, errors }: SectionProps) {
  const fields = [
    ["intro", "Introduction", 4],
    ["story", "Our story", 7],
    ["mission", "Our mission", 3],
    ["vision", "Our vision", 3],
    ["approach", "Teaching approach", 4],
    ["boutique", "Boutique introduction", 3],
  ] as const;
  return (
    <div className="grid gap-5">
      {fields.map(([k, label, rows]) => (
        <Field key={k} label={label} htmlFor={`about.${k}`} error={errors.about?.[k]?.message}>
          <Textarea id={`about.${k}`} rows={rows} {...register(`about.${k}`)} />
        </Field>
      ))}
      <Field label="About image" error={errors.about?.image?.message}>
        <Controller control={control} name="about.image" render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} folder="about" shape="wide" />} />
      </Field>
    </div>
  );
}

function Courses({ register, control, errors }: SectionProps) {
  const arr = useFieldArray({ control, name: "courses" });
  return (
    <div className="space-y-4">
      {arr.fields.map((f, i) => (
        <RowCard key={f.id} index={i} onRemove={() => arr.remove(i)}>
          <Field label="Title" error={errors.courses?.[i]?.title?.message} required className="sm:col-span-2">
            <Input {...register(`courses.${i}.title`)} />
          </Field>
          <Field label="Duration" error={errors.courses?.[i]?.duration?.message}>
            <Input placeholder="6 months" {...register(`courses.${i}.duration`)} />
          </Field>
          <Field label="Level" error={errors.courses?.[i]?.level?.message}>
            <Input placeholder="Diploma / Certificate" {...register(`courses.${i}.level`)} />
          </Field>
          <Field label="Total fees" error={errors.courses?.[i]?.fee?.message}>
            <Input placeholder="₹5,000" {...register(`courses.${i}.fee`)} />
          </Field>
          <Field label="Instalment plan" error={errors.courses?.[i]?.feePlan?.message} hint="One instalment per line">
            <Textarea rows={2} className="min-h-16" placeholder={"At admission: ₹2,000\nAfter 1 month: ₹3,000"} {...register(`courses.${i}.feePlan`)} />
          </Field>
          <Field label="Description" error={errors.courses?.[i]?.description?.message} className="sm:col-span-2">
            <Textarea rows={2} className="min-h-16" {...register(`courses.${i}.description`)} />
          </Field>
          <Field label="Image" error={errors.courses?.[i]?.image?.message} className="sm:col-span-2">
            <Controller control={control} name={`courses.${i}.image`} render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} folder="courses" />} />
          </Field>
        </RowCard>
      ))}
      <Button type="button" variant="outline" onClick={() => arr.append({ title: "", duration: "", level: "", fee: "", feePlan: "", description: "", image: "" })} disabled={arr.fields.length >= 20} icon={<Plus className="size-4" />}>
        Add course
      </Button>
      <Field label="Fee notes / terms" htmlFor="feeNotes" error={errors.feeNotes?.message} hint="One note per line. Shown under the fee structure on the Courses page.">
        <Textarea id="feeNotes" rows={4} {...register("feeNotes")} />
      </Field>
    </div>
  );
}

function Testimonials({ register, control, errors }: SectionProps) {
  const arr = useFieldArray({ control, name: "testimonials" });
  return (
    <div className="space-y-4">
      {arr.fields.map((f, i) => (
        <RowCard key={f.id} index={i} onRemove={() => arr.remove(i)}>
          <Field label="Name" error={errors.testimonials?.[i]?.name?.message} required>
            <Input {...register(`testimonials.${i}.name`)} />
          </Field>
          <Field label="Role / description" error={errors.testimonials?.[i]?.role?.message}>
            <Input placeholder="Diploma graduate" {...register(`testimonials.${i}.role`)} />
          </Field>
          <Field label="Quote" error={errors.testimonials?.[i]?.quote?.message} required className="sm:col-span-2">
            <Textarea rows={3} {...register(`testimonials.${i}.quote`)} />
          </Field>
        </RowCard>
      ))}
      <Button type="button" variant="outline" onClick={() => arr.append({ name: "", role: "", quote: "" })} disabled={arr.fields.length >= 20} icon={<Plus className="size-4" />}>
        Add testimonial
      </Button>
    </div>
  );
}

function Achievements({ register, control, errors }: SectionProps) {
  const arr = useFieldArray({ control, name: "achievements" });
  return (
    <div className="space-y-4">
      {arr.fields.map((f, i) => (
        <RowCard key={f.id} index={i} onRemove={() => arr.remove(i)}>
          <Field label="Title" error={errors.achievements?.[i]?.title?.message} required className="sm:col-span-2">
            <Input {...register(`achievements.${i}.title`)} />
          </Field>
          <Field label="Description" error={errors.achievements?.[i]?.description?.message} className="sm:col-span-2">
            <Textarea rows={2} className="min-h-16" {...register(`achievements.${i}.description`)} />
          </Field>
          <Field label="Image" error={errors.achievements?.[i]?.image?.message} className="sm:col-span-2">
            <Controller control={control} name={`achievements.${i}.image`} render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} folder="achievements" />} />
          </Field>
        </RowCard>
      ))}
      <Button type="button" variant="outline" onClick={() => arr.append({ title: "", description: "", image: "" })} disabled={arr.fields.length >= 20} icon={<Plus className="size-4" />}>
        Add achievement
      </Button>
    </div>
  );
}

function GalleryEditor({ control, errors }: SectionProps) {
  const [adding, setAdding] = useState("");
  return (
    <Controller
      control={control}
      name="gallery"
      render={({ field }) => {
        const items = field.value ?? [];
        return (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {items.map((src, i) => (
                <div key={src + i} className="group relative aspect-square overflow-hidden rounded-xl border border-ivory-300 bg-ivory-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`Gallery ${i + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => field.onChange(items.filter((_, j) => j !== i))}
                    className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-red-600 shadow opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label={`Remove image ${i + 1}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                  {errors.gallery?.[i] && <span className="absolute inset-x-0 bottom-0 bg-red-600 px-2 py-1 text-[0.65rem] text-white">Invalid URL</span>}
                </div>
              ))}
            </div>
            {items.length < 30 && (
              <div className="rounded-xl border border-dashed border-ivory-300 p-5">
                <p className="mb-3 text-sm font-medium">Add an image</p>
                <ImageUpload value={adding} folder="gallery" onChange={setAdding} />
                <Button
                  type="button"
                  size="sm"
                  className="mt-4"
                  disabled={!/^https:\/\/\S+\.\S+/.test(adding)}
                  onClick={() => {
                    field.onChange([...items, adding]);
                    setAdding("");
                  }}
                  icon={<Plus className="size-4" />}
                >
                  Add to gallery
                </Button>
              </div>
            )}
          </div>
        );
      }}
    />
  );
}

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<TabId>("general");
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<SettingsInput>({ resolver: zodResolver(settingsSchema), defaultValues: toForm(settings) });

  const tabHasError = (keys: readonly string[]) => keys.some((k) => k in errors);

  const onSubmit = async (values: SettingsInput) => {
    setServerError(null);
    try {
      const saved = await apiFetch<SiteSettings>("/api/admin/settings", { method: "PUT", json: values });
      reset(toForm(saved));
      toast.success("Website settings saved");
      router.refresh();
    } catch (e) {
      setServerError((e as Error).message);
    }
  };

  const onInvalid = (errs: FieldErrors<SettingsInput>) => {
    const first = TABS.find((t) => t.keys.some((k) => k in errs));
    if (first) setTab(first.id);
    toast.error("Please fix the highlighted fields");
  };

  const props = { register, control, errors };

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
      <div className="mb-6 flex gap-1 overflow-x-auto rounded-2xl border border-ivory-300 bg-ivory-50 p-1.5" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "relative whitespace-nowrap rounded-xl px-4 py-2 text-sm transition",
              tab === t.id ? "bg-burgundy-700 text-ivory-50" : "text-charcoal-700 hover:bg-ivory-200",
            )}
          >
            {t.label}
            {tabHasError(t.keys) && <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-red-500" />}
          </button>
        ))}
      </div>
      {serverError && <Alert tone="error" className="mb-6">{serverError}</Alert>}
      <div className="card-lux p-6 sm:p-8">
        <div hidden={tab !== "general"}><General {...props} /></div>
        <div hidden={tab !== "contact"}><Contact {...props} /></div>
        <div hidden={tab !== "home"}><Home {...props} /></div>
        <div hidden={tab !== "about"}><About {...props} /></div>
        <div hidden={tab !== "courses"}><Courses {...props} /></div>
        <div hidden={tab !== "testimonials"}><Testimonials {...props} /></div>
        <div hidden={tab !== "achievements"}><Achievements {...props} /></div>
        <div hidden={tab !== "gallery"}><GalleryEditor {...props} /></div>
      </div>
      <div className="sticky bottom-4 z-20 mt-6 flex items-center justify-end gap-3 rounded-2xl border border-ivory-300 bg-ivory-50/90 p-3 shadow-lg backdrop-blur">
        {isDirty && <span className="mr-auto pl-2 text-sm text-charcoal-500">You have unsaved changes</span>}
        <Button type="button" variant="ghost" disabled={!isDirty || isSubmitting} onClick={() => reset(toForm(settings))}>
          Discard
        </Button>
        <Button type="submit" loading={isSubmitting} disabled={!isDirty} icon={<Save className="size-4" />}>
          Save settings
        </Button>
      </div>
    </form>
  );
}
