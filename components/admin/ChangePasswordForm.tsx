"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { changePasswordSchema, type ChangePasswordInput } from "@/lib/validations/auth";
import { apiFetch } from "@/lib/client-api";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Form";
import { Alert } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Toast";

export function ChangePasswordForm() {
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema), defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" } });

  const onSubmit = async (values: ChangePasswordInput) => {
    setError(null);
    try {
      await apiFetch("/api/admin/password", { method: "PUT", json: values });
      toast.success("Password changed");
      reset();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card-lux p-6 sm:p-8">
      <h2 className="flex items-center gap-2 font-serif text-2xl">
        <KeyRound className="size-5 text-gold-500" /> Change admin password
      </h2>
      <p className="mt-1 text-sm text-charcoal-500">Use at least 10 characters with letters and numbers.</p>
      {error && <Alert tone="error" className="mt-4">{error}</Alert>}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <Field label="Current password" htmlFor="currentPassword" error={errors.currentPassword?.message}>
          <Input id="currentPassword" type="password" autoComplete="current-password" {...register("currentPassword")} />
        </Field>
        <Field label="New password" htmlFor="newPassword" error={errors.newPassword?.message}>
          <Input id="newPassword" type="password" autoComplete="new-password" {...register("newPassword")} />
        </Field>
        <Field label="Confirm new password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <Input id="confirmPassword" type="password" autoComplete="new-password" {...register("confirmPassword")} />
        </Field>
      </div>
      <div className="mt-5 flex justify-end">
        <Button type="submit" variant="outline" loading={isSubmitting}>
          Update password
        </Button>
      </div>
    </form>
  );
}
