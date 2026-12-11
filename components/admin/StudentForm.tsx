"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { genders, studentSchema, studentStatuses, type StudentInput } from "@/lib/validations/student";
import { apiFetch } from "@/lib/client-api";
import type { StudentDTO } from "@/types";
import { toDateInput } from "@/utils/format";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Form";
import { Alert } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Toast";
import { ImageUpload } from "./ImageUpload";
import { CourseSelect } from "./CourseSelect";

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-b border-ivory-300 py-8 first:pt-0 last:border-0 lg:grid-cols-3">
      <div>
        <h2 className="font-serif text-2xl">{title}</h2>
        {description && <p className="mt-1 text-sm text-charcoal-500">{description}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2">{children}</div>
    </section>
  );
}

export function StudentForm({ student, courseOptions }: { student?: StudentDTO; courseOptions: string[] }) {
  const router = useRouter();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<StudentInput>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      fullName: student?.fullName ?? "",
      fatherName: student?.fatherName ?? "",
      motherName: student?.motherName ?? "",
      phone: student?.phone ?? "",
      email: student?.email ?? "",
      address: student?.address ?? "",
      dateOfBirth: toDateInput(student?.dateOfBirth),
      gender: student?.gender ?? "",
      courseName: student?.courseName ?? "",
      enrollmentNumber: student?.enrollmentNumber ?? "",
      admissionDate: toDateInput(student?.admissionDate) || new Date().toISOString().slice(0, 10),
      courseDuration: student?.courseDuration ?? "",
      photoUrl: student?.photoUrl ?? "",
      status: student?.status ?? "Active",
    },
  });

  const onSubmit = async (values: StudentInput) => {
    setServerError(null);
    try {
      const saved = await apiFetch<StudentDTO>(student ? `/api/admin/students/${student.id}` : "/api/admin/students", {
        method: student ? "PUT" : "POST",
        json: values,
      });
      toast.success(student ? "Student details updated" : `Student added with ID ${saved.studentId}`);
      router.push(`/admin/students/${saved.id}`);
      router.refresh();
    } catch (e) {
      setServerError((e as Error).message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const err = (k: keyof StudentInput) => errors[k]?.message as string | undefined;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card-lux p-6 sm:p-8">
      {serverError && <Alert tone="error" className="mb-6">{serverError}</Alert>}
      {student && (
        <p className="mb-6 text-sm text-charcoal-500">
          Student ID: <span className="font-mono font-medium text-charcoal-900">{student.studentId}</span>
        </p>
      )}

      <Section title="Personal details" description="Basic information about the student.">
        <Field label="Full name" htmlFor="fullName" error={err("fullName")} required className="sm:col-span-2">
          <Input id="fullName" aria-invalid={!!errors.fullName} {...register("fullName")} />
        </Field>
        <Field label="Father's name" htmlFor="fatherName" error={err("fatherName")} required>
          <Input id="fatherName" aria-invalid={!!errors.fatherName} {...register("fatherName")} />
        </Field>
        <Field label="Mother's name" htmlFor="motherName" error={err("motherName")}>
          <Input id="motherName" {...register("motherName")} />
        </Field>
        <Field label="Date of birth" htmlFor="dateOfBirth" error={err("dateOfBirth")}>
          <Input id="dateOfBirth" type="date" {...register("dateOfBirth")} />
        </Field>
        <Field label="Gender" htmlFor="gender" error={err("gender")}>
          <Select id="gender" {...register("gender")}>
            <option value="">Prefer not to say</option>
            {genders.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </Select>
        </Field>
        <Field label="Photo" className="sm:col-span-2">
          <Controller control={control} name="photoUrl" render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} folder="students" shape="circle" error={err("photoUrl")} />} />
        </Field>
      </Section>

      <Section title="Contact" description="How the academy can reach the student.">
        <Field label="Phone number" htmlFor="phone" error={err("phone")} required>
          <Input id="phone" type="tel" aria-invalid={!!errors.phone} {...register("phone")} />
        </Field>
        <Field label="Email" htmlFor="email" error={err("email")}>
          <Input id="email" type="email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Address" htmlFor="address" error={err("address")} required className="sm:col-span-2">
          <Textarea id="address" rows={3} className="min-h-20" aria-invalid={!!errors.address} {...register("address")} />
        </Field>
      </Section>

      <Section title="Admission" description="Course, roll number and admission details.">
        <Field label="Course name" htmlFor="courseName" error={err("courseName")} required className="sm:col-span-2">
          <Controller
            control={control}
            name="courseName"
            render={({ field }) => (
              <CourseSelect id="courseName" value={field.value ?? ""} onChange={field.onChange} onBlur={field.onBlur} options={courseOptions} invalid={!!errors.courseName} />
            )}
          />
        </Field>
        <Field
          label="Roll number"
          htmlFor="enrollmentNumber"
          error={err("enrollmentNumber")}
          required={!!student}
          hint={student ? "Must be unique." : "Leave blank to auto-assign the next roll number (SIFT151, SIFT152, …)."}
        >
          <Input id="enrollmentNumber" className="uppercase" placeholder={student ? undefined : "Auto: next SIFT number"} aria-invalid={!!errors.enrollmentNumber} {...register("enrollmentNumber")} />
        </Field>
        <Field label="Admission date" htmlFor="admissionDate" error={err("admissionDate")} required>
          <Input id="admissionDate" type="date" aria-invalid={!!errors.admissionDate} {...register("admissionDate")} />
        </Field>
        <Field label="Course duration" htmlFor="courseDuration" error={err("courseDuration")} required hint="e.g. 6 months">
          <Input id="courseDuration" aria-invalid={!!errors.courseDuration} {...register("courseDuration")} />
        </Field>
        <Field label="Status" htmlFor="status" error={err("status")} required>
          <Select id="status" {...register("status")}>
            {studentStatuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </Field>
      </Section>

      <div className="flex flex-col-reverse gap-3 pt-6 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting} disabled={!!student && !isDirty} icon={<Save className="size-4" />}>
          {student ? "Save changes" : "Add student"}
        </Button>
      </div>
    </form>
  );
}
