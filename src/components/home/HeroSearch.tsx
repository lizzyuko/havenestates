"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LOCATIONS, PURPOSE_LABELS, TYPE_LABELS } from "@/data/site";
import { serializeFilters } from "@/lib/filters";
import { cn } from "@/lib/utils";
import type { PropertyPurpose, PropertyType } from "@/types";

const PRICE_STEPS = [
  5_000_000, 10_000_000, 25_000_000, 50_000_000, 100_000_000, 150_000_000, 250_000_000, 500_000_000,
  1_000_000_000, 2_000_000_000,
];

const priceLabel = (n: number) => (n >= 1_000_000_000 ? `₦${n / 1_000_000_000}B` : `₦${n / 1_000_000}M`);

/** Homepage search. Sends the visitor to the catalogue with filters applied. */
export function HeroSearch({ className }: { className?: string }) {
  const router = useRouter();
  const [purpose, setPurpose] = useState<PropertyPurpose | "">("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState<PropertyType | "">("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const minPrice = min ? Number(min) : null;
    const maxPrice = max ? Number(max) : null;
    if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
      setError("Minimum price must be lower than maximum price.");
      return;
    }
    setError("");
    const query = serializeFilters({
      purpose,
      location,
      type: type ? [type] : [],
      minPrice,
      maxPrice,
    });
    router.push(`/properties/${query ? `?${query}` : ""}`);
  };

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      aria-label="Search properties"
      className={cn("bg-white shadow-lift", className)}
    >
      {/* Purpose tabs */}
      <div className="flex border-b border-line" role="radiogroup" aria-label="Purpose">
        {(["", "sale", "rent"] as const).map((value) => (
          <button
            key={value || "all"}
            type="button"
            role="radio"
            aria-checked={purpose === value}
            onClick={() => setPurpose(value)}
            className={cn(
              "relative px-5 py-3.5 text-[13px] font-medium tracking-wide transition-colors sm:px-7",
              purpose === value ? "text-forest" : "text-muted hover:text-ink",
              "after:absolute after:inset-x-5 after:bottom-0 after:h-0.5 after:bg-champagne after:transition-transform sm:after:inset-x-7",
              purpose === value ? "after:scale-x-100" : "after:scale-x-0",
            )}
          >
            {value ? (value === "sale" ? "Buy" : "Rent") : "All"}
            <span className="sr-only"> ({value ? PURPOSE_LABELS[value] : "any purpose"})</span>
          </button>
        ))}
      </div>

      <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-[1.3fr_1.1fr_1fr_1fr_auto]">
        <SearchField label="Location">
          {(id) => (
            <select id={id} value={location} onChange={(e) => setLocation(e.target.value)} className={selectClass}>
              <option value="">Any location</option>
              <optgroup label="Cities">
                {LOCATIONS.slice(0, 2).map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </optgroup>
              <optgroup label="Areas">
                {LOCATIONS.slice(2).map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </optgroup>
            </select>
          )}
        </SearchField>
        <SearchField label="Property type">
          {(id) => (
            <select
              id={id}
              value={type}
              onChange={(e) => setType(e.target.value as PropertyType | "")}
              className={selectClass}
            >
              <option value="">Any type</option>
              {Object.entries(TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </SearchField>
        <SearchField label="Min price">
          {(id) => (
            <select id={id} value={min} onChange={(e) => setMin(e.target.value)} className={selectClass}>
              <option value="">No min</option>
              {PRICE_STEPS.map((p) => (
                <option key={p} value={p}>
                  {priceLabel(p)}
                </option>
              ))}
            </select>
          )}
        </SearchField>
        <SearchField label="Max price">
          {(id) => (
            <select id={id} value={max} onChange={(e) => setMax(e.target.value)} className={selectClass}>
              <option value="">No max</option>
              {PRICE_STEPS.map((p) => (
                <option key={p} value={p}>
                  {priceLabel(p)}
                </option>
              ))}
            </select>
          )}
        </SearchField>
        <div className="bg-white p-3 sm:col-span-2 lg:col-span-1">
          <button
            type="submit"
            className="flex h-full min-h-13 w-full items-center justify-center gap-2 bg-forest px-8 text-sm font-medium tracking-wide text-white transition-colors hover:bg-forest-900"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Search
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="border-t border-line px-5 py-3 text-sm text-error">
          {error}
        </p>
      )}
    </form>
  );
}

const selectClass =
  "w-full cursor-pointer appearance-none bg-transparent pr-6 text-[15px] text-ink focus:outline-none";

function SearchField({ label, children }: { label: string; children: (id: string) => React.ReactNode }) {
  const id = `hero-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className="relative bg-white px-5 py-3.5 focus-within:bg-ivory/60">
      <label htmlFor={id} className="mb-1 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
        {label}
      </label>
      {children(id)}
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute bottom-4.5 right-5 h-4 w-4 text-muted"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
