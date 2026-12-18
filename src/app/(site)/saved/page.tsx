import type { Metadata } from "next";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const metadata: Metadata = {
  title: "Saved Properties",
  description: "Every property you save is kept on this device, ready to compare and revisit.",
};

export default function SavedPage() {
  return (
    <PhasePlaceholder
      phase={4}
      eyebrow="Saved Properties"
      title="Your shortlist"
      description="Every property you save is kept on this device, ready to compare and revisit."
    />
  );
}
