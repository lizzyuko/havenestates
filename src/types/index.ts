/**
 * Core domain types for Haven Estates.
 * Every entity stored in localStorage is described here.
 */

export type PropertyPurpose = "sale" | "rent";

export type PropertyType =
  | "apartment"
  | "detached"
  | "semi-detached"
  | "duplex"
  | "terrace"
  | "land";

export type Furnishing = "furnished" | "semi-furnished" | "unfurnished";

export type Amenity =
  | "pool"
  | "parking"
  | "security"
  | "gym"
  | "garden"
  | "power"
  | "water"
  | "cctv"
  | "bq"
  | "smart-home"
  | "elevator"
  | "waterfront";

/** Listing lifecycle. Only `active` listings appear in the public catalogue. */
export type ListingStatus = "active" | "under-offer" | "sold" | "let" | "archived";

/** Locations offered in the search UI. A property belongs to one area in one city. */
export type City = "Lagos" | "Abuja";

export type Area =
  | "Lekki"
  | "Victoria Island"
  | "Ikoyi"
  | "Ajah"
  | "Ikeja"
  | "Maitama"
  | "Asokoro"
  | "Wuse";

export interface Property {
  id: string;
  title: string;
  slug: string;
  description: string;
  city: City;
  area: Area;
  address: string;
  /** Price in Naira. Rentals are priced per year, as is usual in Nigeria. */
  price: number;
  purpose: PropertyPurpose;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  parkingSpaces: number;
  /** Floor area or plot size in square metres. */
  sizeSqm: number;
  furnishing: Furnishing;
  amenities: Amenity[];
  images: string[];
  featured: boolean;
  status: ListingStatus;
  /** ISO date string. */
  dateAdded: string;
}

export type EnquiryStatus = "new" | "contacted" | "resolved";

export interface Enquiry {
  id: string;
  /** Present when the enquiry came from a property page. */
  propertyId?: string;
  propertyTitle?: string;
  /** Where the enquiry was submitted from. */
  source: "property" | "contact" | "list-property";
  fullName: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export type InspectionStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type InspectionTime = "morning" | "midday" | "afternoon" | "evening";

export interface InspectionRequest {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertySlug: string;
  fullName: string;
  email: string;
  phone: string;
  /** yyyy-mm-dd */
  preferredDate: string;
  preferredTime: InspectionTime;
  message?: string;
  status: InspectionStatus;
  createdAt: string;
}

export interface AdminSession {
  email: string;
  name: string;
  signedInAt: string;
}

/** Aggregate counters shown on the admin overview. */
export interface ActivityLog {
  /** Total number of times any property has been saved on this device. */
  favouritesAdded: number;
}
