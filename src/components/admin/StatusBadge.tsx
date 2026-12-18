import { Badge } from "@/components/ui";
import { STATUS_LABELS } from "@/data/site";
import type { EnquiryStatus, InspectionStatus, ListingStatus } from "@/types";

type AnyStatus = EnquiryStatus | InspectionStatus | ListingStatus;

const TONES: Record<AnyStatus, Parameters<typeof Badge>[0]["tone"]> = {
  new: "champagne",
  contacted: "neutral",
  resolved: "success",
  pending: "warning",
  confirmed: "forest",
  completed: "success",
  cancelled: "error",
  active: "success",
  "under-offer": "warning",
  sold: "neutral",
  let: "neutral",
  archived: "error",
};

const LABELS: Partial<Record<AnyStatus, string>> = {
  new: "New",
  contacted: "Contacted",
  resolved: "Resolved",
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  ...STATUS_LABELS,
};

export function StatusBadge({ status }: { status: AnyStatus }) {
  return <Badge tone={TONES[status]}>{LABELS[status] ?? status}</Badge>;
}
