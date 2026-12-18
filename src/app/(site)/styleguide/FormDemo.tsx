"use client";

import { useState } from "react";
import { Button, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/ui";
import { LOCATIONS } from "@/data/site";

/** Shows the form controls and the validation pattern every form will use. */
export function FormDemo() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState(false);
  const error = submitted && !/^\S+@\S+\.\S+$/.test(email) ? "Enter a valid email address, like name@example.com." : undefined;

  return (
    <form
      noValidate
      className="grid gap-5 border border-line bg-white p-6 sm:grid-cols-2 sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        setSent(/^\S+@\S+\.\S+$/.test(email));
      }}
    >
      <Field label="Full name" hint="As it appears on your ID.">
        {({ id, describedBy }) => <Input id={id} aria-describedby={describedBy} placeholder="Ada Obi" />}
      </Field>
      <Field label="Email" required error={error}>
        {({ id, describedBy, invalid }) => (
          <Input
            id={id}
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setSent(false);
            }}
            aria-describedby={describedBy}
            invalid={invalid}
            placeholder="name@example.com"
          />
        )}
      </Field>
      <Field label="Location">
        {({ id }) => (
          <Select id={id} defaultValue="">
            <option value="">Any location</option>
            {LOCATIONS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </Select>
        )}
      </Field>
      <div className="flex flex-col justify-end gap-3 pb-1">
        <Checkbox label="Swimming pool" />
        <Checkbox label="Gym" defaultChecked />
      </div>
      <Field label="Message" className="sm:col-span-2">
        {({ id }) => <Textarea id={id} placeholder="Tell us what you're looking for" />}
      </Field>
      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center">
        <Button type="submit">Try validation</Button>
        {sent && <Notice tone="success">Looks good. Real forms will save to localStorage.</Notice>}
      </div>
    </form>
  );
}
