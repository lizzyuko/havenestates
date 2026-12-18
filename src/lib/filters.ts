/**
 * Catalogue filtering, shared by the homepage search and the properties
 * page. Filters live in the URL query string, so every result set can be
 * linked, bookmarked and refreshed.
 */
import { LOCATIONS } from "@/data/site";
import type { Amenity, Furnishing, Property, PropertyPurpose, PropertyType } from "@/types";

export type SortOption = "newest" | "price-asc" | "price-desc";

export interface PropertyFilters {
  q: string;
  location: string;
  type: PropertyType[];
  purpose: PropertyPurpose | "";
  minPrice: number | null;
  maxPrice: number | null;
  /** Minimum bedrooms; 5 means "5+". */
  beds: number | null;
  baths: number | null;
  furnishing: Furnishing[];
  amenities: Amenity[];
  sort: SortOption;
}

export const DEFAULT_FILTERS: PropertyFilters = {
  q: "",
  location: "",
  type: [],
  purpose: "",
  minPrice: null,
  maxPrice: null,
  beds: null,
  baths: null,
  furnishing: [],
  amenities: [],
  sort: "newest",
};

const PROPERTY_TYPES: PropertyType[] = ["apartment", "detached", "semi-detached", "duplex", "terrace", "land"];
const FURNISHINGS: Furnishing[] = ["furnished", "semi-furnished", "unfurnished"];
const AMENITIES: Amenity[] = ["pool", "parking", "security", "gym", "garden"];
const SORTS: SortOption[] = ["newest", "price-asc", "price-desc"];

function toNumber(value: string | null): number | null {
  if (!value) return null;
  const n = Number(value.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function toList<T extends string>(value: string | null, allowed: readonly T[]): T[] {
  if (!value) return [];
  return value.split(",").filter((v): v is T => (allowed as readonly string[]).includes(v));
}

/** Read filters from a query string, ignoring anything unknown. */
export function parseFilters(params: URLSearchParams): PropertyFilters {
  const purpose = params.get("purpose");
  const sort = params.get("sort");
  const location = params.get("location") ?? "";
  return {
    q: params.get("q")?.trim() ?? "",
    location: (LOCATIONS as string[]).includes(location) ? location : "",
    type: toList(params.get("type"), PROPERTY_TYPES),
    purpose: purpose === "sale" || purpose === "rent" ? purpose : "",
    minPrice: toNumber(params.get("min")),
    maxPrice: toNumber(params.get("max")),
    beds: toNumber(params.get("beds")),
    baths: toNumber(params.get("baths")),
    furnishing: toList(params.get("furnishing"), FURNISHINGS),
    amenities: toList(params.get("amenities"), AMENITIES),
    sort: (SORTS as string[]).includes(sort ?? "") ? (sort as SortOption) : "newest",
  };
}

/** Write filters to a query string, omitting defaults to keep URLs short. */
export function serializeFilters(filters: Partial<PropertyFilters>): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.location) params.set("location", filters.location);
  if (filters.type?.length) params.set("type", filters.type.join(","));
  if (filters.purpose) params.set("purpose", filters.purpose);
  if (filters.minPrice != null) params.set("min", String(filters.minPrice));
  if (filters.maxPrice != null) params.set("max", String(filters.maxPrice));
  if (filters.beds != null) params.set("beds", String(filters.beds));
  if (filters.baths != null) params.set("baths", String(filters.baths));
  if (filters.furnishing?.length) params.set("furnishing", filters.furnishing.join(","));
  if (filters.amenities?.length) params.set("amenities", filters.amenities.join(","));
  if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
  return params.toString();
}

/** Every active condition must match (filters combine with AND). */
export function matchesFilters(p: Property, f: PropertyFilters): boolean {
  if (f.q) {
    const haystack = `${p.title} ${p.area} ${p.city} ${p.address} ${p.type}`.toLowerCase();
    if (!f.q.toLowerCase().split(/\s+/).every((word) => haystack.includes(word))) return false;
  }
  if (f.location && p.city !== f.location && p.area !== f.location) return false;
  if (f.type.length && !f.type.includes(p.type)) return false;
  if (f.purpose && p.purpose !== f.purpose) return false;
  if (f.minPrice != null && p.price < f.minPrice) return false;
  if (f.maxPrice != null && p.price > f.maxPrice) return false;
  if (f.beds != null && (f.beds >= 5 ? p.bedrooms < 5 : p.bedrooms !== f.beds)) return false;
  if (f.baths != null && p.bathrooms < f.baths) return false;
  if (f.furnishing.length && !f.furnishing.includes(p.furnishing)) return false;
  if (f.amenities.length && !f.amenities.every((a) => p.amenities.includes(a))) return false;
  return true;
}

export function sortProperties(list: Property[], sort: SortOption): Property[] {
  const copy = [...list];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    default:
      return copy.sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));
  }
}

export function applyFilters(list: Property[], filters: PropertyFilters): Property[] {
  return sortProperties(
    list.filter((p) => matchesFilters(p, filters)),
    filters.sort,
  );
}

/** Number of user-set filters, for "Filters (3)" badges. */
export function countActiveFilters(f: PropertyFilters): number {
  return (
    (f.q ? 1 : 0) +
    (f.location ? 1 : 0) +
    f.type.length +
    (f.purpose ? 1 : 0) +
    (f.minPrice != null ? 1 : 0) +
    (f.maxPrice != null ? 1 : 0) +
    (f.beds != null ? 1 : 0) +
    (f.baths != null ? 1 : 0) +
    f.furnishing.length +
    f.amenities.length
  );
}
