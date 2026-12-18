import type {
  Amenity,
  Area,
  City,
  Furnishing,
  ListingStatus,
  PropertyPurpose,
  PropertyType,
} from "@/types";

/**
 * Fictional company details. Haven Estates is a portfolio demo: none of
 * these contact details belong to a real person or business.
 */
export const SITE = {
  name: "Haven Estates",
  tagline: "Find a place that feels like home.",
  description:
    "Discover thoughtfully selected homes, apartments and land across Lagos and Abuja. A portfolio demonstration by Haven Estates.",
  // Update this once you know your live address (used for SEO metadata and the sitemap).
  url: "https://havenestates.pages.dev",
  contact: {
    // Reserved-style demo details. The .demo domain and 0700 number are
    // not routable to a real person.
    email: "hello@havenestates.demo",
    phone: "+234 700 000 0000",
    whatsapp: "+234 700 000 0001",
    addressLines: ["14 Demo Crescent, Off Admiralty Way", "Lekki Phase 1, Lagos"],
    abujaOffice: ["7 Sample Close, Off Aminu Kano Crescent", "Wuse II, Abuja"],
    hours: "Mon to Fri, 9:00 to 17:00 · Sat, 10:00 to 14:00",
  },
  social: [
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "X", href: "https://x.com/" },
    { label: "Facebook", href: "https://www.facebook.com/" },
  ],
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Properties", href: "/properties/" },
  { label: "Buy", href: "/properties/?purpose=sale" },
  { label: "Rent", href: "/properties/?purpose=rent" },
  { label: "About Us", href: "/about/" },
  { label: "Contact", href: "/contact/" },
] as const;

export const CITIES: City[] = ["Lagos", "Abuja"];

export const AREAS_BY_CITY: Record<City, Area[]> = {
  Lagos: ["Lekki", "Victoria Island", "Ikoyi", "Ajah", "Ikeja"],
  Abuja: ["Maitama", "Asokoro", "Wuse"],
};

/** Every option in the location filter, cities first, then areas. */
export const LOCATIONS: (City | Area)[] = [
  "Lagos",
  "Abuja",
  "Lekki",
  "Victoria Island",
  "Ikoyi",
  "Ajah",
  "Ikeja",
  "Maitama",
  "Asokoro",
  "Wuse",
];

export const PURPOSE_LABELS: Record<PropertyPurpose, string> = {
  sale: "For Sale",
  rent: "For Rent",
};

export const TYPE_LABELS: Record<PropertyType, string> = {
  apartment: "Apartment",
  detached: "Detached House",
  "semi-detached": "Semi-detached House",
  duplex: "Duplex",
  terrace: "Terrace",
  land: "Land",
};

export const FURNISHING_LABELS: Record<Furnishing, string> = {
  furnished: "Furnished",
  "semi-furnished": "Semi-furnished",
  unfurnished: "Unfurnished",
};

export const STATUS_LABELS: Record<ListingStatus, string> = {
  active: "Active",
  "under-offer": "Under Offer",
  sold: "Sold",
  let: "Let",
  archived: "Archived",
};

export const AMENITY_LABELS: Record<Amenity, string> = {
  pool: "Swimming Pool",
  parking: "Parking",
  security: "24/7 Security",
  gym: "Gym",
  garden: "Garden",
  power: "Backup Power",
  water: "Treated Water",
  cctv: "CCTV",
  bq: "Boys' Quarters",
  "smart-home": "Smart Home",
  elevator: "Elevator",
  waterfront: "Waterfront",
};

/** Amenities offered as catalogue filters (the brief's "additional features"). */
export const FILTERABLE_AMENITIES: Amenity[] = ["pool", "parking", "security", "gym", "garden"];

/** Homepage category tiles and where they lead. */
export const CATEGORIES = [
  { label: "Luxury Apartments", type: "apartment", href: "/properties/?type=apartment" },
  { label: "Detached Houses", type: "detached", href: "/properties/?type=detached" },
  { label: "Duplexes", type: "duplex", href: "/properties/?type=duplex" },
  { label: "Terraces", type: "terrace", href: "/properties/?type=terrace" },
  { label: "Land and Plots", type: "land", href: "/properties/?type=land" },
] as const satisfies readonly { label: string; type: PropertyType; href: string }[];

/** Demo-only admin credentials, published on purpose (see README). */
export const DEMO_ADMIN = {
  email: "admin@havenestates.demo",
  password: "HavenDemo2026!",
  name: "Demo Administrator",
} as const;
