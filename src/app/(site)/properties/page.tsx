import type { Metadata } from "next";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const metadata: Metadata = {
  title: "Properties",
  description: "Browse homes, apartments and land for sale and rent across Lagos and Abuja.",
};

export default function PropertiesPage() {
  return (
    <PhasePlaceholder
      phase={3}
      eyebrow="Property catalogue"
      title="Available properties"
      description="Search, filter and sort every Haven Estates listing across Lagos and Abuja."
    />
  );
}
