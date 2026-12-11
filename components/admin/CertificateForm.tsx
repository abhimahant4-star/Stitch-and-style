"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { CERTIFICATE_TYPE_LABELS, certificateRelations, certificateSchema, certificateStatuses, certificateTemplates, type CertificateInput } from "@/lib/validations/certificate";
import { apiFetch } from "@/lib/client-api";
import type { CertificateDTO } from "@/types";
import { toDateInput } from "@/utils/format";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Form";
import { Alert } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Toast";
import { StudentPicker, type PickedStudent } from "./StudentPicker";
import { CourseSelect } from "./CourseSelect";

export function CertificateForm({ certificate, initialStudent, courseOptions = [] }: { certificate?: CertificateDTO; initialStudent?: PickedStudent | null; courseOptions?: string[] }) {
  const router = useRouter();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [picked, setPicked] = useState<PickedStudent | null>(initialStudent ?? null);
  const today = new Date().toISOString().slice(0, 10);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CertificateInput>({
    resolver: zodResolver(certificateSchema),
    defaultValues: {
      student: certificate?.student ?? initialStudent?.id ?? "",
      courseName: certificate?.courseName ?? initialStudent?.courseName ?? "",
      completionDate: toDateInput(certificate?.completionDate) || today,
      issueDate: toDateInput(certificate?.issueDate) || today,
      grade: certificate?.grade ?? "",
      relation: certificate?.relation ?? "",
      guardianName: certificate?.guardianName ?? "",
      duration: certificate?.duration ?? "",
      session: certificate?.session ?? "",
      template: certificate?.template ?? "Signature",
      status: certificate?.status ?? "Valid",
    },
  });

  const internship = watch("template") === "Internship";

  const onSubmit = async (values: CertificateInput) => {
    setServerError(null);
    try {
      const saved = await apiFetch<CertificateDTO>(certificate ? `/api/admin/certificates/${certificate.id}` : "/api/admin/certificates", {
        method: certificate ? "PUT" : "POST",
        json: values,
      });
      toast.success(certificate ? "Certificate updated" : `Certificate ${saved.certificateId} created`);
      router.push("/admin/certificates");
      router.refresh();
    } catch (e) {
      setServerError((e as Error).message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card-lux space-y-6 p-6 sm:p-8">
      {serverError && <Alert tone="error">{serverError}</Alert>}
      {certificate && (
        <p className="text-sm text-charcoal-500">
          Certificate ID: <span className="font-mono font-medium text-charcoal-900">{certificate.certificateId}</span> <span className="text-xs">(generated automatically, cannot be changed)</span>
        </p>
      )}
      <Field label="Student" error={errors.student?.message} required hint="Student name and roll number are taken from the student record.">
        <Controller
          control={control}
          name="student"
          render={({ field }) => (
            <StudentPicker
              value={picked}
              error={errors.student?.message}
              onChange={(s) => {
                setPicked(s);
                field.onChange(s?.id ?? "");
                if (s) setValue("courseName", s.courseName, { shouldDirty: true });
              }}
            />
          )}
        />
      </Field>
      <Field label="Certificate type" htmlFor="template" error={errors.template?.message} required hint="Same design; only the wording changes (“of Completion … the training in” or “of Internship … the internship in”).">
        <Select id="template" {...register("template")}>
          {certificateTemplates.map((t) => (
            <option key={t} value={t}>
              {CERTIFICATE_TYPE_LABELS[t]}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label={internship ? "Internship in" : "Course name"}
        htmlFor="courseName"
        error={errors.courseName?.message}
        hint={internship ? "e.g. Fashion Designing and Tailoring. Defaults to the student's enrolled course." : "Defaults to the student's enrolled course."}
      >
        <Controller
          control={control}
          name="courseName"
          render={({ field }) => (
            <CourseSelect id="courseName" value={field.value ?? ""} onChange={field.onChange} onBlur={field.onBlur} options={courseOptions} invalid={!!errors.courseName} />
          )}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Completion date" htmlFor="completionDate" error={errors.completionDate?.message} required>
          <Input id="completionDate" type="date" aria-invalid={!!errors.completionDate} {...register("completionDate")} />
        </Field>
        <Field label="Issue date" htmlFor="issueDate" error={errors.issueDate?.message} required>
          <Input id="issueDate" type="date" aria-invalid={!!errors.issueDate} {...register("issueDate")} />
        </Field>
        <Field label="Grade" htmlFor="grade" error={errors.grade?.message} hint="Optional, e.g. A+">
          <Input id="grade" maxLength={10} {...register("grade")} />
        </Field>
        <Field label="Status" htmlFor="status" error={errors.status?.message} required>
          <Select id="status" {...register("status")}>
            {certificateStatuses.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </Field>
      </div>
      <fieldset className="space-y-5 border-t border-ivory-300 pt-6">
        <legend className="pt-6 text-sm font-medium text-charcoal-900">Printed details</legend>
        <p className="-mt-3 text-xs text-charcoal-500">Shown on the certificate. Leave blank to fill them in automatically from the student record.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Son / Daughter / Wife of" htmlFor="relation" error={errors.relation?.message}>
            <Select id="relation" {...register("relation")}>
              <option value="">Automatic (from gender)</option>
              {certificateRelations.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          </Field>
          <Field label="Father's / husband's name" htmlFor="guardianName" error={errors.guardianName?.message} hint="Blank = father's name from the student record">
            <Input id="guardianName" maxLength={120} {...register("guardianName")} />
          </Field>
          <Field label="Course duration" htmlFor="duration" error={errors.duration?.message} hint="Blank = student's course duration, e.g. One Year">
            <Input id="duration" maxLength={40} {...register("duration")} />
          </Field>
          <Field label="Session" htmlFor="session" error={errors.session?.message} hint="Blank = from admission and completion dates, e.g. 2024-25">
            <Input id="session" maxLength={20} {...register("session")} />
          </Field>
        </div>
      </fieldset>
      <div className="flex flex-col-reverse gap-3 border-t border-ivory-300 pt-6 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting} icon={<Save className="size-4" />}>
          {certificate ? "Save changes" : "Create certificate"}
        </Button>
      </div>
    </form>
  );
}
