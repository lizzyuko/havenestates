"use client";

import { useMemo } from "react";
import { PropertyCard, PropertyCardSkeleton } from "@/components/property/PropertyCard";
import { usePublicProperties } from "@/hooks/useData";
import { sortProperties } from "@/lib/filters";

/** Six featured listings, topped up with the newest if fewer are featured. */
export function FeaturedProperties() {
  const { value: properties, ready } = usePublicProperties();

  const featured = useMemo(() => {
    const sorted = sortProperties(properties, "newest");
    const picked = sorted.filter((p) => p.featured);
    const rest = sorted.filter((p) => !p.featured);
    return [...picked, ...rest].slice(0, 6);
  }, [properties]);

  if (!ready) {
    return (
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <PropertyCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!featured.length) {
    return <p className="text-muted">New listings are on their way. Please check back soon.</p>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {featured.map((property, i) => (
        <PropertyCard key={property.id} property={property} priority={i < 3} />
      ))}
    </div>
  );
}
