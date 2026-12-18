import type { Property } from "@/types";

const nairaFull = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

/** ₦250,000,000 */
export function formatNaira(amount: number): string {
  return nairaFull.format(amount);
}

/** Compact form for cards and tables: ₦250M, ₦1.25B, ₦950K. */
export function formatNairaCompact(amount: number): string {
  const units: [number, string][] = [
    [1_000_000_000, "B"],
    [1_000_000, "M"],
    [1_000, "K"],
  ];
  for (const [size, suffix] of units) {
    if (amount >= size) {
      const value = amount / size;
      const rounded = value >= 100 ? Math.round(value) : Math.round(value * 100) / 100;
      return `₦${rounded}${suffix}`;
    }
  }
  return `₦${amount}`;
}

/** Price with its period, e.g. "₦18,000,000 / year" for rentals. */
export function formatPrice(property: Pick<Property, "price" | "purpose">, compact = false): string {
  const value = compact ? formatNairaCompact(property.price) : formatNaira(property.price);
  return property.purpose === "rent" ? `${value} / year` : value;
}

/** "Lekki, Lagos" */
export function formatLocation(property: Pick<Property, "area" | "city">): string {
  return `${property.area}, ${property.city}`;
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** "18 Dec 2026". Accepts ISO strings or yyyy-mm-dd. */
export function formatDate(value: string): string {
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}
