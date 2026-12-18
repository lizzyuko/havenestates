"use client";

import { Loader2, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Button, Field, Input, Notice, Select, Textarea } from "@/components/ui";
import { addEnquiry } from "@/lib/db";
import { email, fakeLatency, hasErrors, minLength, phone, required, type Errors } from "@/lib/validation";

const SUBJECTS = [
  { value: "general", label: "General enquiry" },
  { value: "buying", label: "Buying a property" },
  { value: "renting", label: "Renting a property" },
  { value: "list-property", label: "Listing a property with us" },
  { value: "inspection", label: "Arranging an inspection" },
] as const;

type SubjectValue = (typeof SUBJECTS)[number]["value"];

interface Values {
  fullName: string;
  email: string;
  phone: string;
  subject: SubjectValue | "";
  message: string;
}

const EMPTY: Values = { fullName: "", email: "", phone: "", subject: "", message: "" };

function validate(v: Values): Errors<Values> {
  return {
    fullName: required(v.fullName, "full name"),
    email: email(v.email),
    phone: phone(v.phone),
    subject: v.subject ? undefined : "Please choose a subject.",
    message: minLength(v.message, 10, "Message"),
  };
}

export function ContactForm() {
  const params = useSearchParams();
  const preset = SUBJECTS.find((s) => s.value === params.get("subject"))?.value ?? "";
  const [values, setValues] = useState<Values>({ ...EMPTY, subject: preset });
  const [errors, setErrors] = useState<Errors<Values>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const formRef = useRef<HTMLFormElement>(null);

  const update = (field: keyof Values) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const next = { ...values, [field]: event.target.value };
    setValues(next);
    if (errors[field]) setErrors({ ...errors, [field]: validate(next)[field] });
    if (status === "success" || status === "error") setStatus("idle");
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (hasErrors(found)) {
      setStatus("error");
      // Move focus to the first invalid field.
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setStatus("submitting");
    await fakeLatency();
    const subjectLabel = SUBJECTS.find((s) => s.value === values.subject)?.label;
    addEnquiry({
      source: values.subject === "list-property" ? "list-property" : "contact",
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      subject: subjectLabel,
      message: values.message.trim(),
    });
    setValues({ ...EMPTY });
    setErrors({});
    setStatus("success");
  };

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="space-y-5">
      {values.subject === "list-property" && status !== "success" && (
        <Notice title="Thinking of selling or letting?">
          Tell us about the property: its location, type, size and your asking price. An adviser will follow up to
          arrange a valuation visit.
        </Notice>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" required error={errors.fullName}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} autoComplete="name" value={values.fullName} onChange={update("fullName")} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>
        <Field label="Email" required error={errors.email}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} type="email" autoComplete="email" value={values.email} onChange={update("email")} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>
        <Field label="Phone" required error={errors.phone}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} type="tel" autoComplete="tel" placeholder="0803 123 4567" value={values.phone} onChange={update("phone")} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>
        <Field label="Subject" required error={errors.subject}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} value={values.subject} onChange={update("subject")} aria-describedby={describedBy} invalid={invalid}>
              <option value="">Choose a subject</option>
              {SUBJECTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Message" required error={errors.message}>
        {({ id, describedBy, invalid }) => (
          <Textarea id={id} rows={6} value={values.message} onChange={update("message")} aria-describedby={describedBy} invalid={invalid} placeholder="How can we help?" />
        )}
      </Field>

      {status === "success" && (
        <Notice tone="success" title="Thank you, your message has been received.">
          This is a demo, so nothing was emailed. Your message was saved in this browser and now appears in the admin
          dashboard under Enquiries.
        </Notice>
      )}
      {status === "error" && (
        <Notice tone="error" title="Please check the highlighted fields.">
          A few details are missing or need correcting.
        </Notice>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">Demo form: submissions are stored only in your browser.</p>
        <Button type="submit" size="lg" disabled={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" /> Send message
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
