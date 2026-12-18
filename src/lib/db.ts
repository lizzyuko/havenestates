/**
 * Haven Estates local data layer.
 *
 * The public site and the admin dashboard read and write the same stores,
 * so a change in one is reflected in the other immediately (and in other
 * open tabs). Seed data is written once, on first visit, and never
 * overwrites later changes unless "Reset demo data" is used.
 */
import { SEED_PROPERTIES } from "@/data/properties";
import type {
  ActivityLog,
  AdminSession,
  Enquiry,
  EnquiryStatus,
  InspectionRequest,
  InspectionStatus,
  ListingStatus,
  Property,
} from "@/types";
import {
  isActivityLog,
  isAdminSession,
  isEnquiry,
  isInspection,
  isProperty,
  isStringArray,
  listOf,
  valueOf,
} from "./guards";
import { STORAGE_KEYS } from "./storage";
import { createStore } from "./store";
import { createId, slugify } from "./utils";

const cloneSeed = (): Property[] => structuredClone(SEED_PROPERTIES);

/* ------------------------------------------------------------------ */
/* Stores                                                              */
/* ------------------------------------------------------------------ */

export const propertiesStore = createStore<Property[]>({
  key: STORAGE_KEYS.properties,
  parse: listOf(isProperty),
  fallback: [],
  seed: cloneSeed,
});

export const favouritesStore = createStore<string[]>({
  key: STORAGE_KEYS.favourites,
  parse: valueOf(isStringArray),
  fallback: [],
});

export const enquiriesStore = createStore<Enquiry[]>({
  key: STORAGE_KEYS.enquiries,
  parse: listOf(isEnquiry),
  fallback: [],
});

export const inspectionsStore = createStore<InspectionRequest[]>({
  key: STORAGE_KEYS.inspections,
  parse: listOf(isInspection),
  fallback: [],
});

export const activityStore = createStore<ActivityLog>({
  key: STORAGE_KEYS.activity,
  parse: valueOf(isActivityLog),
  fallback: { favouritesAdded: 0 },
});

export const adminSessionStore = createStore<AdminSession | null>({
  key: STORAGE_KEYS.adminSession,
  parse: (v) => (v === null ? null : valueOf(isAdminSession)(v)),
  fallback: null,
  area: "session",
});

/* ------------------------------------------------------------------ */
/* Properties                                                          */
/* ------------------------------------------------------------------ */

export type PropertyInput = Omit<Property, "id" | "dateAdded">;

/** Listings visible to the public: active ones only. */
export function isPubliclyListed(property: Property): boolean {
  return property.status === "active";
}

export function findPropertyBySlug(slug: string): Property | undefined {
  return propertiesStore.get().find((p) => p.slug === slug);
}

export function findPropertyById(id: string): Property | undefined {
  return propertiesStore.get().find((p) => p.id === id);
}

/** Return `base`, or `base-2`, `base-3`... so slugs stay unique. */
export function uniqueSlug(base: string, ignoreId?: string): string {
  const root = slugify(base) || "property";
  const taken = new Set(
    propertiesStore
      .get()
      .filter((p) => p.id !== ignoreId)
      .map((p) => p.slug),
  );
  if (!taken.has(root)) return root;
  let n = 2;
  while (taken.has(`${root}-${n}`)) n += 1;
  return `${root}-${n}`;
}

export function isSlugTaken(slug: string, ignoreId?: string): boolean {
  return propertiesStore.get().some((p) => p.slug === slug && p.id !== ignoreId);
}

export function createProperty(input: PropertyInput): Property {
  const property: Property = {
    ...input,
    id: createId("hv"),
    slug: uniqueSlug(input.slug || input.title),
    dateAdded: new Date().toISOString().slice(0, 10),
  };
  propertiesStore.set((list) => [property, ...list]);
  return property;
}

export function updateProperty(id: string, changes: Partial<PropertyInput>): Property | undefined {
  let updated: Property | undefined;
  propertiesStore.set((list) =>
    list.map((p) => {
      if (p.id !== id) return p;
      const slug = changes.slug !== undefined ? uniqueSlug(changes.slug || changes.title || p.title, id) : p.slug;
      updated = { ...p, ...changes, slug };
      return updated;
    }),
  );
  return updated;
}

export function setPropertyStatus(id: string, status: ListingStatus): void {
  updateProperty(id, { status });
}

export function deleteProperty(id: string): void {
  propertiesStore.set((list) => list.filter((p) => p.id !== id));
  // Keep favourites tidy when a saved listing disappears.
  favouritesStore.set((ids) => ids.filter((fid) => fid !== id));
}

/* ------------------------------------------------------------------ */
/* Favourites                                                          */
/* ------------------------------------------------------------------ */

export function isFavourite(id: string): boolean {
  return favouritesStore.get().includes(id);
}

/** Add or remove a favourite. Returns the new saved state. */
export function toggleFavourite(id: string): boolean {
  const saved = isFavourite(id);
  favouritesStore.set((ids) => (saved ? ids.filter((fid) => fid !== id) : [...ids, id]));
  if (!saved) {
    activityStore.set((log) => ({ ...log, favouritesAdded: log.favouritesAdded + 1 }));
  }
  return !saved;
}

/* ------------------------------------------------------------------ */
/* Enquiries                                                           */
/* ------------------------------------------------------------------ */

export type EnquiryInput = Omit<Enquiry, "id" | "status" | "createdAt">;

export function addEnquiry(input: EnquiryInput): Enquiry {
  const enquiry: Enquiry = {
    ...input,
    id: createId("enq"),
    status: "new",
    createdAt: new Date().toISOString(),
  };
  enquiriesStore.set((list) => [enquiry, ...list]);
  return enquiry;
}

export function setEnquiryStatus(id: string, status: EnquiryStatus): void {
  enquiriesStore.set((list) => list.map((e) => (e.id === id ? { ...e, status } : e)));
}

export function deleteEnquiry(id: string): void {
  enquiriesStore.set((list) => list.filter((e) => e.id !== id));
}

/* ------------------------------------------------------------------ */
/* Inspections                                                         */
/* ------------------------------------------------------------------ */

export type InspectionInput = Omit<InspectionRequest, "id" | "status" | "createdAt">;

export function addInspection(input: InspectionInput): InspectionRequest {
  const request: InspectionRequest = {
    ...input,
    id: createId("insp"),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  inspectionsStore.set((list) => [request, ...list]);
  return request;
}

export function setInspectionStatus(id: string, status: InspectionStatus): void {
  inspectionsStore.set((list) => list.map((r) => (r.id === id ? { ...r, status } : r)));
}

export function deleteInspection(id: string): void {
  inspectionsStore.set((list) => list.filter((r) => r.id !== id));
}

/* ------------------------------------------------------------------ */
/* Demo reset                                                          */
/* ------------------------------------------------------------------ */

/**
 * Restore the original demo listings and clear all locally submitted
 * data. The admin session is kept so the admin stays signed in.
 */
export function resetDemoData(): void {
  propertiesStore.set(cloneSeed());
  favouritesStore.clear();
  enquiriesStore.clear();
  inspectionsStore.clear();
  activityStore.clear();
}
