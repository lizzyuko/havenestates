import type { Metadata } from "next";
import { InspectionsManager } from "@/components/admin/InspectionsManager";

export const metadata: Metadata = { title: "Inspection Requests" };

export default function Page() {
  return <InspectionsManager />;
}
