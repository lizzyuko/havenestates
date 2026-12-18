"use client";

import { SearchX } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { ButtonLink, EmptyState } from "@/components/ui";
import { useAllProperties } from "@/hooks/useData";
import { AdminHeader } from "./AdminShell";
import { PropertyForm } from "./PropertyForm";

/** Edit page. The listing id travels in the query string (?id=) so the route works on a static host. */
export function EditProperty() {
  const id = useSearchParams().get("id");
  const { value: properties, ready } = useAllProperties();
  if (!ready) return null;
  const property = properties.find((p) => p.id === id);

  if (!property) {
    return (
      <EmptyState
        icon={SearchX}
        title="Property not found"
        description="It may have been deleted. Return to the property list to choose another."
        action={<ButtonLink href="/admin/properties/">Back to properties</ButtonLink>}
      />
    );
  }

  return (
    <>
      <AdminHeader title="Edit property" description={`${property.title} · ${property.id.toUpperCase()}`} />
      {/* key resets the form if a different listing is opened */}
      <PropertyForm key={property.id} property={property} />
    </>
  );
}
