"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calculator, Plus, Save, Trash2 } from "lucide-react";
import { marksheetSchema, type MarksheetInput } from "@/lib/validations/marksheet";
import { apiFetch } from "@/lib/client-api";
import type { MarksheetDTO } from "@/types";
import { calculateMarks } from "@/utils/grading";
import { toDateInput } from "@/utils/format";
import { cn } from "@/utils/cn";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Form";
import { Alert } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Toast";
import { StudentPicker, type PickedStudent } from "./StudentPicker";

export function MarksheetForm({ marksheet, initialStudent }: { marksheet?: MarksheetDTO; initialStudent?: PickedStudent | null }) {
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
    formState: { errors, isSubmitting },
  } = useForm<MarksheetInput>({
    resolver: zodResolver(marksheetSchema),
    defaultValues: {
      student: marksheet?.student ?? initialStudent?.id ?? "",
      courseName: marksheet?.courseName ?? initialStudent?.courseName ?? "",
      examinationName: marksheet?.examinationName ?? "",
      examinationDate: toDateInput(marksheet?.examinationDate) || today,
      issueDate: toDateInput(marksheet?.issueDate) || today,
      subjects: marksheet?.subjects.map((s) => ({ name: s.name, maxMarks: s.maxMarks, obtainedMarks: s.obtainedMarks })) ?? [
        { name: "", maxMarks: 100, obtainedMarks: 0 },
      ],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "subjects" });
  const subjects = useWatch({ control, name: "subjects" });
  const calc = calculateMarks((subjects ?? []).map((s) => ({ name: s?.name ?? "", maxMarks: Number(s?.maxMarks) || 0, obtainedMarks: Number(s?.obtainedMarks) || 0 })));

  const onSubmit = async (values: MarksheetInput) => {
    setServerError(null);
    try {
      const saved = await apiFetch<MarksheetDTO>(marksheet ? `/api/admin/marksheets/${marksheet.id}` : "/api/admin/marksheets", {
        method: marksheet ? "PUT" : "POST",
        json: values,
      });
      toast.success(marksheet ? "Marksheet updated" : `Marksheet ${saved.marksheetId} created`);
      router.push(`/admin/marksheets/${saved.id}`);
      router.refresh();
    } catch (e) {
      setServerError((e as Error).message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const subjectsRootError = (errors.subjects as { message?: string; root?: { message?: string } } | undefined)?.message ?? (errors.subjects as { root?: { message?: string } } | undefined)?.root?.message;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 lg:grid-cols-3">
      <div className="card-lux space-y-6 p-6 sm:p-8 lg:col-span-2">
        {serverError && <Alert tone="error">{serverError}</Alert>}
        {marksheet && (
          <p className="text-sm text-charcoal-500">
            Marksheet ID: <span className="font-mono font-medium text-charcoal-900">{marksheet.marksheetId}</span>
          </p>
        )}
        <Field label="Student" error={errors.student?.message} required>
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
                  if (s) setValue("courseName", s.courseName);
                }}
              />
            )}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Course name" htmlFor="courseName" error={errors.courseName?.message} className="sm:col-span-2">
            <Input id="courseName" {...register("courseName")} />
          </Field>
          <Field label="Examination name" htmlFor="examinationName" error={errors.examinationName?.message} required className="sm:col-span-2" hint="e.g. Final Examination 2026">
            <Input id="examinationName" aria-invalid={!!errors.examinationName} {...register("examinationName")} />
          </Field>
          <Field label="Examination date" htmlFor="examinationDate" error={errors.examinationDate?.message} required>
            <Input id="examinationDate" type="date" aria-invalid={!!errors.examinationDate} {...register("examinationDate")} />
          </Field>
          <Field label="Issue date" htmlFor="issueDate" error={errors.issueDate?.message} required>
            <Input id="issueDate" type="date" aria-invalid={!!errors.issueDate} {...register("issueDate")} />
          </Field>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Subject-wise marks</h2>
            <Button type="button" size="sm" variant="outline" disabled={fields.length >= 20} onClick={() => append({ name: "", maxMarks: 100, obtainedMarks: 0 })} icon={<Plus className="size-4" />}>
              Add subject
            </Button>
          </div>
          {subjectsRootError && <p className="mt-2 text-xs text-red-600">{subjectsRootError}</p>}
          <div className="mt-4 space-y-3">
            <div className="hidden grid-cols-[1fr_7rem_7rem_2.75rem] gap-3 px-1 text-xs font-medium uppercase tracking-wider text-charcoal-500 sm:grid">
              <span>Subject</span>
              <span>Max marks</span>
              <span>Obtained</span>
              <span />
            </div>
            {fields.map((f, i) => {
              const e = errors.subjects?.[i];
              return (
                <div key={f.id} className="grid grid-cols-2 gap-3 rounded-xl border border-ivory-300 p-3 sm:grid-cols-[1fr_7rem_7rem_2.75rem] sm:border-0 sm:p-0">
                  <div className="col-span-2 sm:col-span-1">
                    <Input placeholder={`Subject ${i + 1}`} aria-label={`Subject ${i + 1} name`} aria-invalid={!!e?.name} {...register(`subjects.${i}.name`)} />
                    {e?.name && <p className="mt-1 text-xs text-red-600">{e.name.message}</p>}
                  </div>
                  <div>
                    <Input type="number" min={1} max={1000} inputMode="numeric" aria-label="Maximum marks" aria-invalid={!!e?.maxMarks} {...register(`subjects.${i}.maxMarks`, { valueAsNumber: true })} />
                    {e?.maxMarks && <p className="mt-1 text-xs text-red-600">{e.maxMarks.message}</p>}
                  </div>
                  <div>
                    <Input type="number" min={0} max={1000} step="0.5" inputMode="decimal" aria-label="Obtained marks" aria-invalid={!!e?.obtainedMarks} {...register(`subjects.${i}.obtainedMarks`, { valueAsNumber: true })} />
                    {e?.obtainedMarks && <p className="mt-1 text-xs text-red-600">{e.obtainedMarks.message}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    disabled={fields.length === 1}
                    className="col-span-2 grid h-11 place-items-center rounded-xl border border-ivory-300 text-charcoal-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 sm:col-span-1"
                    aria-label={`Remove subject ${i + 1}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <aside className="lg:sticky lg:top-8 lg:self-start">
        <div className="card-lux overflow-hidden">
          <div className="flex items-center gap-2 bg-burgundy-950 px-6 py-4 text-ivory-50">
            <Calculator className="size-5 text-gold-300" />
            <h2 className="font-serif text-xl">Result preview</h2>
          </div>
          <dl className="divide-y divide-ivory-300 px-6">
            {[
              ["Total maximum marks", calc.totalMaxMarks],
              ["Total obtained marks", calc.totalObtainedMarks],
              ["Percentage", `${calc.percentage.toFixed(2)}%`],
              ["Grade", calc.grade],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-3 text-sm">
                <dt className="text-charcoal-500">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between py-3 text-sm">
              <dt className="text-charcoal-500">Result</dt>
              <dd className={cn("rounded-full px-3 py-0.5 font-semibold", calc.result === "Pass" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700")}>{calc.result}</dd>
            </div>
          </dl>
          <p className="border-t border-ivory-300 px-6 py-3 text-xs text-charcoal-500">Final values are recalculated and verified on the server when saved.</p>
          <div className="space-y-2 border-t border-ivory-300 p-6">
            <Button type="submit" className="w-full" loading={isSubmitting} icon={<Save className="size-4" />}>
              {marksheet ? "Save changes" : "Create marksheet"}
            </Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </div>
      </aside>
    </form>
  );
}
