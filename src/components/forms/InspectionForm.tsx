"use client";

import { CalendarCheck, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button, Field, Input, Notice, Select, Textarea } from "@/components/ui";
import { addInspection } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { email, fakeLatency, futureDate, hasErrors, phone, required, todayISO, type Errors } from "@/lib/validation";
import type { InspectionTime, Property } from "@/types";

export const TIME_LABELS: Record<InspectionTime, string> = {
  morning: "Morning (9:00 to 11:00)",
  midday: "Midday (11:00 to 13:00)",
  afternoon: "Afternoon (13:00 to 15:00)",
  evening: "Late afternoon (15:00 to 17:00)",
};

interface Values {
  fullName: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: InspectionTime | "";
  message: string;
}

const EMPTY: Values = { fullName: "", email: "", phone: "", preferredDate: "", preferredTime: "", message: "" };

function validate(v: Values): Errors<Values> {
  return {
    fullName: required(v.fullName, "full name"),
    email: email(v.email),
    phone: phone(v.phone),
    preferredDate: futureDate(v.preferredDate),
    preferredTime: v.preferredTime ? undefined : "Please choose a preferred time.",
  };
}

export function InspectionForm({ property }: { property: Property }) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors<Values>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [confirmation, setConfirmation] = useState<{ date: string; time: InspectionTime } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const update = (field: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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
    const time = values.preferredTime as InspectionTime;
    addInspection({
      propertyId: property.id,
      propertyTitle: property.title,
      propertySlug: property.slug,
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      preferredDate: values.preferredDate,
      preferredTime: time,
      message: values.message.trim() || undefined,
    });
    setConfirmation({ date: values.preferredDate, time });
    setValues(EMPTY);
    setErrors({});
    setStatus("idle");
  };

  if (confirmation) {
    return (
      <div className="space-y-5">
        <Notice tone="success" title="Inspection request received">
          We&apos;ve noted {formatDate(confirmation.date)}, {TIME_LABELS[confirmation.time].toLowerCase()}. An adviser
          would normally call to confirm. As this is a demo, your request was saved in this browser and appears in the
          admin dashboard under Inspection Requests.
        </Notice>
        <Button variant="outline" className="w-full" onClick={() => setConfirmation(null)}>
          Request another time
        </Button>
      </div>
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="space-y-4" aria-label="Request an inspection">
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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Field label="Preferred date" required error={errors.preferredDate}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} type="date" min={todayISO()} value={values.preferredDate} onChange={update("preferredDate")} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>
        <Field label="Preferred time" required error={errors.preferredTime}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} value={values.preferredTime} onChange={update("preferredTime")} aria-describedby={describedBy} invalid={invalid}>
              <option value="">Choose a time</option>
              {Object.entries(TIME_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Additional message" hint="Optional">
        {({ id, describedBy }) => (
          <Textarea id={id} rows={3} className="min-h-24" value={values.message} onChange={update("message")} aria-describedby={describedBy} placeholder="Anything we should know before the visit?" />
        )}
      </Field>
      {status === "error" && <Notice tone="error" title="Please check the highlighted fields." />}
      <Button type="submit" size="lg" className="w-full" disabled={status === "submitting"}>
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending request…
          </>
        ) : (
          <>
            <CalendarCheck className="h-4 w-4" aria-hidden="true" /> Request inspection
          </>
        )}
      </Button>
      <p className="text-center text-xs text-muted">Demo submission: saved in your browser only.</p>
    </form>
  );
}
