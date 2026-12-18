"use client";

import { Loader2, MessageSquare } from "lucide-react";
import { useRef, useState } from "react";
import { Button, Field, Input, Notice, Textarea } from "@/components/ui";
import { addEnquiry } from "@/lib/db";
import { email, fakeLatency, hasErrors, minLength, phone, required, type Errors } from "@/lib/validation";
import type { Property } from "@/types";

interface Values {
  fullName: string;
  email: string;
  phone: string;
  message: string;
}

function validate(v: Values): Errors<Values> {
  return {
    fullName: required(v.fullName, "full name"),
    email: email(v.email),
    phone: phone(v.phone),
    message: minLength(v.message, 10, "Message"),
  };
}

export function EnquiryForm({ property }: { property: Property }) {
  const initial: Values = {
    fullName: "",
    email: "",
    phone: "",
    message: `Hello, I'm interested in ${property.title} and would like more information.`,
  };
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors<Values>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const formRef = useRef<HTMLFormElement>(null);

  const update = (field: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...values, [field]: e.target.value };
    setValues(next);
    if (errors[field]) setErrors({ ...errors, [field]: validate(next)[field] });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (hasErrors(found)) {
      setStatus("error");
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setStatus("submitting");
    await fakeLatency();
    addEnquiry({
      source: "property",
      propertyId: property.id,
      propertyTitle: property.title,
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      subject: `Enquiry about ${property.title}`,
      message: values.message.trim(),
    });
    setValues(initial);
    setErrors({});
    setStatus("success");
  };

  if (status === "success") {
    return (
      <div className="space-y-5">
        <Notice tone="success" title="Enquiry sent">
          Thank you. An adviser would normally reply within one working day. As this is a demo, your enquiry was saved
          in this browser and appears in the admin dashboard under Enquiries.
        </Notice>
        <Button variant="outline" className="w-full" onClick={() => setStatus("idle")}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="space-y-4" aria-label="Send an enquiry">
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
      <Field label="Phone number" required error={errors.phone}>
        {({ id, describedBy, invalid }) => (
          <Input id={id} type="tel" autoComplete="tel" placeholder="0803 123 4567" value={values.phone} onChange={update("phone")} aria-describedby={describedBy} invalid={invalid} />
        )}
      </Field>
      <Field label="Message" required error={errors.message}>
        {({ id, describedBy, invalid }) => (
          <Textarea id={id} rows={4} value={values.message} onChange={update("message")} aria-describedby={describedBy} invalid={invalid} />
        )}
      </Field>
      {status === "error" && <Notice tone="error" title="Please check the highlighted fields." />}
      <Button type="submit" size="lg" className="w-full" disabled={status === "submitting"}>
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
          </>
        ) : (
          <>
            <MessageSquare className="h-4 w-4" aria-hidden="true" /> Send enquiry
          </>
        )}
      </Button>
      <p className="text-center text-xs text-muted">Demo submission: saved in your browser only.</p>
    </form>
  );
}
