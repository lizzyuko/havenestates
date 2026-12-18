/**
 * Runtime type guards for data read back from storage. Anything that fails
 * these checks is dropped instead of crashing the UI.
 */
import type {
  ActivityLog,
  AdminSession,
  Enquiry,
  InspectionRequest,
  Property,
} from "@/types";

type Rec = Record<string, unknown>;

const isRecord = (v: unknown): v is Rec => typeof v === "object" && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === "string";
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every(isString);

export function isProperty(v: unknown): v is Property {
  return (
    isRecord(v) &&
    isString(v.id) &&
    isString(v.title) &&
    isString(v.slug) &&
    isString(v.city) &&
    isString(v.area) &&
    isNumber(v.price) &&
    (v.purpose === "sale" || v.purpose === "rent") &&
    isString(v.type) &&
    isNumber(v.bedrooms) &&
    isNumber(v.bathrooms) &&
    isStringArray(v.amenities) &&
    isStringArray(v.images) &&
    typeof v.featured === "boolean" &&
    isString(v.status) &&
    isString(v.dateAdded)
  );
}

export function isEnquiry(v: unknown): v is Enquiry {
  return (
    isRecord(v) &&
    isString(v.id) &&
    isString(v.fullName) &&
    isString(v.email) &&
    isString(v.message) &&
    isString(v.status) &&
    isString(v.createdAt)
  );
}

export function isInspection(v: unknown): v is InspectionRequest {
  return (
    isRecord(v) &&
    isString(v.id) &&
    isString(v.propertyId) &&
    isString(v.fullName) &&
    isString(v.preferredDate) &&
    isString(v.status) &&
    isString(v.createdAt)
  );
}

export function isAdminSession(v: unknown): v is AdminSession {
  return isRecord(v) && isString(v.email) && isString(v.name) && isString(v.signedInAt);
}

export function isActivityLog(v: unknown): v is ActivityLog {
  return isRecord(v) && isNumber(v.favouritesAdded);
}

/**
 * Build a parser for lists: keeps valid items and drops broken ones, so one
 * bad record never wipes out the rest. Non-arrays are rejected.
 */
export function listOf<T>(guard: (v: unknown) => v is T) {
  return (v: unknown): T[] | undefined => {
    if (!Array.isArray(v)) return undefined;
    const valid = v.filter(guard);
    if (valid.length !== v.length) {
      console.warn(`[Haven] Dropped ${v.length - valid.length} invalid stored record(s).`);
    }
    return valid;
  };
}

/** Build a parser for a single value from a type guard. */
export function valueOf<T>(guard: (v: unknown) => v is T) {
  return (v: unknown): T | undefined => (guard(v) ? v : undefined);
}

export { isStringArray };
