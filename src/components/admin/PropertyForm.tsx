"use client";

import { ImageOff, Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button, ButtonLink, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/ui";
import { AMENITY_LABELS, AREAS_BY_CITY, CITIES, FURNISHING_LABELS, STATUS_LABELS, TYPE_LABELS } from "@/data/site";
import { createProperty, isSlugTaken, updateProperty, type PropertyInput } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { fakeLatency, hasErrors, type Errors } from "@/lib/validation";
import type { Amenity, Area, City, Furnishing, ListingStatus, Property, PropertyPurpose, PropertyType } from "@/types";
import { useToast } from "./Toast";

/** Form state keeps numbers as strings so inputs can be empty while typing. */
interface Values {
  title: string;
  slug: string;
  description: string;
  city: City;
  area: Area;
  address: string;
  price: string;
  purpose: PropertyPurpose;
  type: PropertyType;
  bedrooms: string;
  bathrooms: string;
  parkingSpaces: string;
  sizeSqm: string;
  furnishing: Furnishing;
  amenities: Amenity[];
  images: string;
  featured: boolean;
  status: ListingStatus;
}

const BLANK: Values = {
  title: "",
  slug: "",
  description: "",
  city: "Lagos",
  area: "Lekki",
  address: "",
  price: "",
  purpose: "sale",
  type: "apartment",
  bedrooms: "",
  bathrooms: "",
  parkingSpaces: "",
  sizeSqm: "",
  furnishing: "unfurnished",
  amenities: [],
  images: "",
  featured: false,
  status: "active",
};

function fromProperty(p: Property): Values {
  return {
    ...p,
    price: String(p.price),
    bedrooms: String(p.bedrooms),
    bathrooms: String(p.bathrooms),
    parkingSpaces: String(p.parkingSpaces),
    sizeSqm: String(p.sizeSqm),
    images: p.images.join("\n"),
  };
}

const imageLines = (text: string) =>
  text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

const isImageUrl = (url: string) => /^https:\/\/\S+$/i.test(url) || /^\/\S+$/.test(url);

function wholeNumber(value: string, label: string, { min = 0, max = 50 } = {}): string | undefined {
  if (value.trim() === "") return `Enter the number of ${label}.`;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return `Use a whole number from ${min} to ${max}.`;
  return undefined;
}

function validate(v: Values, editingId?: string): Errors<Values> {
  const land = v.type === "land";
  const price = Number(v.price.replace(/[,\s]/g, ""));
  const images = imageLines(v.images);
  const slug = v.slug.trim();
  return {
    title: v.title.trim().length < 5 ? "Enter a title of at least 5 characters." : undefined,
    slug: !slug
      ? "Enter a slug, or leave the title to generate one."
      : !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
        ? "Use lowercase letters, numbers and single hyphens only."
        : isSlugTaken(slug, editingId)
          ? "Another listing already uses this slug."
          : undefined,
    description: v.description.trim().length < 40 ? "Write a description of at least 40 characters." : undefined,
    address: v.address.trim().length < 5 ? "Enter the street address." : undefined,
    price: !v.price.trim() || !Number.isFinite(price) || price <= 0 ? "Enter a price in Naira greater than zero." : undefined,
    bedrooms: land ? undefined : wholeNumber(v.bedrooms, "bedrooms", { max: 20 }),
    bathrooms: land ? undefined : wholeNumber(v.bathrooms, "bathrooms", { max: 20 }),
    parkingSpaces: land ? undefined : wholeNumber(v.parkingSpaces, "parking spaces", { max: 30 }),
    sizeSqm: wholeNumber(v.sizeSqm, "square metres", { min: 1, max: 1_000_000 }),
    images: !images.length
      ? "Add at least one image URL."
      : images.some((u) => !isImageUrl(u))
        ? "Each line must be an https:// URL or a /path to a file in /public."
        : undefined,
  };
}

function toInput(v: Values): PropertyInput {
  const land = v.type === "land";
  return {
    title: v.title.trim(),
    slug: v.slug.trim(),
    description: v.description.trim(),
    city: v.city,
    area: v.area,
    address: v.address.trim(),
    price: Number(v.price.replace(/[,\s]/g, "")),
    purpose: v.purpose,
    type: v.type,
    bedrooms: land ? 0 : Number(v.bedrooms),
    bathrooms: land ? 0 : Number(v.bathrooms),
    parkingSpaces: land ? 0 : Number(v.parkingSpaces),
    sizeSqm: Number(v.sizeSqm),
    furnishing: land ? "unfurnished" : v.furnishing,
    amenities: v.amenities,
    images: imageLines(v.images),
    featured: v.featured,
    status: v.status,
  };
}

export function PropertyForm({ property }: { property?: Property }) {
  const router = useRouter();
  const toast = useToast();
  const editing = Boolean(property);
  const [values, setValues] = useState<Values>(property ? fromProperty(property) : BLANK);
  const [slugTouched, setSlugTouched] = useState(editing);
  const [errors, setErrors] = useState<Errors<Values>>({});
  const [saving, setSaving] = useState(false);
  const [brokenPreviews, setBrokenPreviews] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const land = values.type === "land";

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...values, [key]: value };
    if (key === "title" && !slugTouched) next.slug = slugify(String(value));
    if (key === "city") next.area = AREAS_BY_CITY[value as City][0];
    setValues(next);
    // Re-check a field that is already showing an error as the admin fixes it.
    if (errors[key] || (key === "title" && errors.slug)) {
      const found = validate(next, property?.id);
      setErrors((e) => ({ ...e, [key]: found[key], slug: key === "title" ? found.slug : e.slug }));
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values, property?.id);
    setErrors(found);
    if (hasErrors(found)) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setSaving(true);
    await fakeLatency(500);
    if (property) {
      updateProperty(property.id, toInput(values));
      toast("Property updated");
    } else {
      createProperty(toInput(values));
      toast("Property added to the catalogue");
    }
    router.push("/admin/properties/");
  };

  const previews = imageLines(values.images).filter(isImageUrl).slice(0, 8);

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="space-y-6">
      {hasErrors(errors) && <Notice tone="error" title="Some fields need attention." />}

      <Section title="Basic details">
        <Field label="Property title" required error={errors.title}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} value={values.title} onChange={(e) => set("title", e.target.value)} aria-describedby={describedBy} invalid={invalid} placeholder="e.g. Lekki Garden Duplex" />
          )}
        </Field>
        <Field label="Slug" required error={errors.slug} hint={`Public address: /properties/${values.slug || "your-slug"}/`}>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              value={values.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"));
              }}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>
        <Field label="Description" required error={errors.description} className="sm:col-span-2">
          {({ id, describedBy, invalid }) => (
            <Textarea id={id} rows={6} value={values.description} onChange={(e) => set("description", e.target.value)} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>
      </Section>

      <Section title="Location">
        <Field label="City" required>
          {({ id }) => (
            <Select id={id} value={values.city} onChange={(e) => set("city", e.target.value as City)}>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Area" required>
          {({ id }) => (
            <Select id={id} value={values.area} onChange={(e) => set("area", e.target.value as Area)}>
              {AREAS_BY_CITY[values.city].map((a) => <option key={a}>{a}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Address" required error={errors.address} className="sm:col-span-2">
          {({ id, describedBy, invalid }) => (
            <Input id={id} value={values.address} onChange={(e) => set("address", e.target.value)} aria-describedby={describedBy} invalid={invalid} placeholder="Street, district, city" />
          )}
        </Field>
      </Section>

      <Section title="Price and type">
        <Field label={values.purpose === "rent" ? "Price per year (₦)" : "Price (₦)"} required error={errors.price}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} inputMode="numeric" value={values.price} onChange={(e) => set("price", e.target.value.replace(/[^\d,]/g, ""))} aria-describedby={describedBy} invalid={invalid} placeholder="150000000" />
          )}
        </Field>
        <Field label="Purpose" required>
          {({ id }) => (
            <Select id={id} value={values.purpose} onChange={(e) => set("purpose", e.target.value as PropertyPurpose)}>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </Select>
          )}
        </Field>
        <Field label="Property type" required>
          {({ id }) => (
            <Select id={id} value={values.type} onChange={(e) => set("type", e.target.value as PropertyType)}>
              {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          )}
        </Field>
        <Field label={land ? "Plot size (sqm)" : "Floor area (sqm)"} required error={errors.sizeSqm}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} type="number" min={1} value={values.sizeSqm} onChange={(e) => set("sizeSqm", e.target.value)} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>
      </Section>

      {!land && (
        <Section title="Rooms and furnishing">
          <Field label="Bedrooms" required error={errors.bedrooms}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} type="number" min={0} value={values.bedrooms} onChange={(e) => set("bedrooms", e.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
          <Field label="Bathrooms" required error={errors.bathrooms}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} type="number" min={0} value={values.bathrooms} onChange={(e) => set("bathrooms", e.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
          <Field label="Parking spaces" required error={errors.parkingSpaces}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} type="number" min={0} value={values.parkingSpaces} onChange={(e) => set("parkingSpaces", e.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
          <Field label="Furnishing" required>
            {({ id }) => (
              <Select id={id} value={values.furnishing} onChange={(e) => set("furnishing", e.target.value as Furnishing)}>
                {Object.entries(FURNISHING_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            )}
          </Field>
        </Section>
      )}

      <Section title="Amenities">
        <div className="grid grid-cols-2 gap-3 sm:col-span-2 md:grid-cols-3">
          {(Object.entries(AMENITY_LABELS) as [Amenity, string][]).map(([value, label]) => (
            <Checkbox
              key={value}
              label={label}
              checked={values.amenities.includes(value)}
              onChange={() =>
                set("amenities", values.amenities.includes(value) ? values.amenities.filter((a) => a !== value) : [...values.amenities, value])
              }
            />
          ))}
        </div>
      </Section>

      <Section title="Images">
        <Field
          label="Image URLs"
          required
          error={errors.images}
          hint="One per line. The first image is the cover. Use https:// links (e.g. from Unsplash) or /images/... for files in the public folder."
          className="sm:col-span-2"
        >
          {({ id, describedBy, invalid }) => (
            <Textarea id={id} rows={5} className="font-mono text-[13px]!" value={values.images} onChange={(e) => set("images", e.target.value)} aria-describedby={describedBy} invalid={invalid} placeholder="https://images.unsplash.com/photo-..." />
          )}
        </Field>
        {previews.length > 0 && (
          <ul className="grid grid-cols-3 gap-3 sm:col-span-2 sm:grid-cols-4 lg:grid-cols-6" aria-label="Image previews">
            {previews.map((src, i) => (
              <li key={`${src}-${i}`} className="relative aspect-[4/3] overflow-hidden border border-line bg-ivory">
                {brokenPreviews.includes(src) ? (
                  <div className="flex h-full flex-col items-center justify-center gap-1 p-2 text-center text-[11px] text-error">
                    <ImageOff className="h-4 w-4" aria-hidden="true" /> Can&apos;t load
                  </div>
                ) : (
                  // Plain <img> is intentional: this is a live preview of arbitrary admin-entered URLs.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt={`Preview ${i + 1}`} className="h-full w-full object-cover" onError={() => setBrokenPreviews((b) => [...b, src])} />
                )}
                {i === 0 && <span className="absolute left-1.5 top-1.5 bg-forest px-1.5 py-0.5 text-[10px] text-white">Cover</span>}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Visibility">
        <Field label="Listing status" required hint="Only Active listings appear in the public catalogue.">
          {({ id, describedBy }) => (
            <Select id={id} value={values.status} onChange={(e) => set("status", e.target.value as ListingStatus)} aria-describedby={describedBy}>
              {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          )}
        </Field>
        <div className="flex items-end pb-3">
          <Checkbox label="Feature this property on the homepage" checked={values.featured} onChange={(e) => set("featured", e.target.checked)} />
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-4 flex flex-col-reverse gap-3 border-t border-line bg-ivory/95 px-4 py-4 backdrop-blur sm:mx-0 sm:flex-row sm:justify-end sm:px-0">
        <ButtonLink href="/admin/properties/" variant="ghost">Cancel</ButtonLink>
        <Button type="submit" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          {saving ? "Saving…" : editing ? "Save changes" : "Add property"}
        </Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border border-line bg-white p-5 sm:p-7">
      <legend className="sr-only">{title}</legend>
      <h2 className="mb-5 font-sans text-sm font-semibold" aria-hidden="true">{title}</h2>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}
