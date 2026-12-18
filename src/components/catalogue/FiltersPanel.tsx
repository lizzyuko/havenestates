"use client";

import { Checkbox } from "@/components/ui";
import { FILTERABLE_AMENITIES, AMENITY_LABELS, FURNISHING_LABELS, LOCATIONS, TYPE_LABELS } from "@/data/site";
import type { PropertyFilters } from "@/lib/filters";
import { cn } from "@/lib/utils";
import type { Amenity, Furnishing, PropertyType } from "@/types";

interface Props {
  filters: PropertyFilters;
  onChange: (changes: Partial<PropertyFilters>) => void;
  idPrefix: string;
}

const BED_OPTIONS = [1, 2, 3, 4, 5];
const BATH_OPTIONS = [1, 2, 3, 4];

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

const parsePrice = (value: string): number | null => {
  const digits = value.replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
};

/** Every catalogue filter. Used in the desktop sidebar and the mobile drawer. */
export function FiltersPanel({ filters, onChange, idPrefix }: Props) {
  const priceError =
    filters.minPrice != null && filters.maxPrice != null && filters.minPrice > filters.maxPrice
      ? "Minimum price is higher than maximum price."
      : "";

  return (
    <div className="divide-y divide-line">
      <Group title="Purpose">
        <div className="grid grid-cols-3 border border-line-strong" role="radiogroup" aria-label="Purpose">
          {([
            ["", "All"],
            ["sale", "For Sale"],
            ["rent", "For Rent"],
          ] as const).map(([value, label]) => (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={filters.purpose === value}
              onClick={() => onChange({ purpose: value })}
              className={cn(
                "h-10 text-[13px] font-medium transition-colors",
                filters.purpose === value ? "bg-forest text-white" : "text-ink/80 hover:bg-ivory",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Location">
        <label htmlFor={`${idPrefix}-location`} className="sr-only">
          Location
        </label>
        <select
          id={`${idPrefix}-location`}
          value={filters.location}
          onChange={(e) => onChange({ location: e.target.value })}
          className="h-11 w-full rounded-xs border border-line-strong bg-white px-3 text-ink focus:border-forest focus:outline-none"
        >
          <option value="">All locations</option>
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
      </Group>

      <Group title="Property type">
        <div className="space-y-2.5">
          {(Object.entries(TYPE_LABELS) as [PropertyType, string][]).map(([value, label]) => (
            <Checkbox
              key={value}
              id={`${idPrefix}-type-${value}`}
              label={label}
              checked={filters.type.includes(value)}
              onChange={() => onChange({ type: toggle(filters.type, value) })}
            />
          ))}
        </div>
      </Group>

      <Group title="Price range (₦)">
        <div className="grid grid-cols-2 gap-2">
          <PriceInput
            id={`${idPrefix}-min`}
            label="Minimum price"
            placeholder="Min"
            value={filters.minPrice}
            onCommit={(minPrice) => onChange({ minPrice })}
          />
          <PriceInput
            id={`${idPrefix}-max`}
            label="Maximum price"
            placeholder="Max"
            value={filters.maxPrice}
            onCommit={(maxPrice) => onChange({ maxPrice })}
          />
        </div>
        {priceError && (
          <p role="alert" className="mt-2 text-xs text-error">
            {priceError}
          </p>
        )}
      </Group>

      <Group title="Bedrooms">
        <Chips
          label="Bedrooms"
          options={BED_OPTIONS}
          value={filters.beds}
          format={(n) => (n === 5 ? "5+" : String(n))}
          onChange={(beds) => onChange({ beds })}
        />
      </Group>

      <Group title="Bathrooms">
        <Chips
          label="Minimum bathrooms"
          options={BATH_OPTIONS}
          value={filters.baths}
          format={(n) => `${n}+`}
          onChange={(baths) => onChange({ baths })}
        />
      </Group>

      <Group title="Furnishing">
        <div className="space-y-2.5">
          {(Object.entries(FURNISHING_LABELS) as [Furnishing, string][]).map(([value, label]) => (
            <Checkbox
              key={value}
              id={`${idPrefix}-furn-${value}`}
              label={label}
              checked={filters.furnishing.includes(value)}
              onChange={() => onChange({ furnishing: toggle(filters.furnishing, value) })}
            />
          ))}
        </div>
      </Group>

      <Group title="Features">
        <div className="space-y-2.5">
          {FILTERABLE_AMENITIES.map((value: Amenity) => (
            <Checkbox
              key={value}
              id={`${idPrefix}-amen-${value}`}
              label={value === "security" ? "Security" : AMENITY_LABELS[value]}
              checked={filters.amenities.includes(value)}
              onChange={() => onChange({ amenities: toggle(filters.amenities, value) })}
            />
          ))}
        </div>
      </Group>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="py-5 first:pt-0">
      <legend className="mb-3 float-left w-full text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
        {title}
      </legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

function Chips({
  label,
  options,
  value,
  format,
  onChange,
}: {
  label: string;
  options: number[];
  value: number | null;
  format: (n: number) => string;
  onChange: (value: number | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      <ChipButton active={value == null} onClick={() => onChange(null)}>
        Any
      </ChipButton>
      {options.map((n) => (
        <ChipButton key={n} active={value === n} onClick={() => onChange(value === n ? null : n)}>
          {format(n)}
        </ChipButton>
      ))}
    </div>
  );
}

function ChipButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "h-9 min-w-11 rounded-xs border px-3 text-[13px] font-medium transition-colors",
        active ? "border-forest bg-forest text-white" : "border-line-strong text-ink/80 hover:border-forest",
      )}
    >
      {children}
    </button>
  );
}

/** Price box that formats with thousands separators and applies on blur or Enter. */
function PriceInput({
  id,
  label,
  placeholder,
  value,
  onCommit,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: number | null;
  onCommit: (value: number | null) => void;
}) {
  const display = value == null ? "" : value.toLocaleString("en-NG");
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        // Re-mount when the committed value changes (e.g. Clear all).
        key={display}
        id={id}
        inputMode="numeric"
        defaultValue={display}
        placeholder={placeholder}
        onBlur={(e) => onCommit(parsePrice(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onCommit(parsePrice(e.currentTarget.value));
          }
        }}
        className="h-11 w-full rounded-xs border border-line-strong bg-white px-3 text-ink placeholder:text-muted/70 focus:border-forest focus:outline-none"
      />
    </div>
  );
}
