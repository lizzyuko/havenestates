"use client";

import { useMemo } from "react";
import {
  activityStore,
  adminSessionStore,
  enquiriesStore,
  favouritesStore,
  inspectionsStore,
  isPubliclyListed,
  propertiesStore,
} from "@/lib/db";
import type { ActivityLog, AdminSession, Enquiry, InspectionRequest, Property } from "@/types";
import { useStore } from "./useStore";

// Stable server snapshots (must not be recreated on every render).
const NO_PROPERTIES: Property[] = [];
const NO_IDS: string[] = [];
const NO_ENQUIRIES: Enquiry[] = [];
const NO_INSPECTIONS: InspectionRequest[] = [];
const NO_ACTIVITY: ActivityLog = { favouritesAdded: 0 };

/** Every listing, including archived ones (admin views). */
export function useAllProperties() {
  return useStore(propertiesStore, NO_PROPERTIES);
}

/** Listings shown on the public site. */
export function usePublicProperties() {
  const { value, ready } = useAllProperties();
  const listed = useMemo(() => value.filter(isPubliclyListed), [value]);
  return { value: listed, ready };
}

export function useFavourites() {
  return useStore(favouritesStore, NO_IDS);
}

export function useEnquiries() {
  return useStore(enquiriesStore, NO_ENQUIRIES);
}

export function useInspections() {
  return useStore(inspectionsStore, NO_INSPECTIONS);
}

export function useActivity() {
  return useStore(activityStore, NO_ACTIVITY);
}

export function useAdminSession() {
  return useStore<AdminSession | null>(adminSessionStore, null);
}
