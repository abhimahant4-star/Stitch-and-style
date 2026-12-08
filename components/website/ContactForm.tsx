"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send } from "lucide-react";
import { contactSchema, type ContactInput } from "@/lib/validations/enquiry";
import { apiFetch } from "@/lib/client-api";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Form";
import { Alert } from "@/components/ui/Feedback";

export function ContactForm({ defaultSubject = "" }: { defaultSubject?: string }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", phone: "", email: "", subject: defaultSubject, message: "", website: "" },
  });

  const onSubmit = async (values: ContactInput) => {
    setServerError(null);
    try {
      await apiFetch("/api/contact", { method: "POST", json: values });
      setSent(true);
      reset({ name: "", phone: "", email: "", subject: "", message: "", website: "" });
    } catch (e) {
      setServerError((e as Error).message);
    }
  };

  if (sent) {
    return (
      <div className="card-lux flex flex-col items-center px-8 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-8" />
        </span>
        <h3 className="mt-6 text-3xl">Thank you!</h3>
        <p className="mt-3 max-w-sm text-charcoal-500">Your message has reached us. Our team will get back to you within one working day.</p>
        <Button variant="outline" className="mt-8" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card-lux space-y-5 p-6 sm:p-10">
      <div>
        <h2 className="text-3xl">Send us a message</h2>
        <p className="mt-1 text-sm text-charcoal-500">Fields marked * are required.</p>
      </div>
      {serverError && <Alert tone="error">{serverError}</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="name" error={errors.name?.message} required>
          <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field label="Phone number" htmlFor="phone" error={errors.phone?.message} required>
          <Input id="phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />
        </Field>
      </div>
      <Field label="Email" htmlFor="email" error={errors.email?.message} required>
        <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field label="Subject" htmlFor="subject" error={errors.subject?.message} required>
        <Input id="subject" aria-invalid={!!errors.subject} {...register("subject")} />
      </Field>
      <Field label="Message" htmlFor="message" error={errors.message?.message} required>
        <Textarea id="message" rows={5} aria-invalid={!!errors.message} {...register("message")} />
      </Field>
      {/* Honeypot field: hidden from humans */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      <Button type="submit" size="lg" loading={isSubmitting} icon={<Send className="size-4" />} className="w-full sm:w-auto">
        {isSubmitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
