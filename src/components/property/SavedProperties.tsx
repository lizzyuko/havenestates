"use client";

import { Heart, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, ButtonLink, ConfirmDialog, EmptyState } from "@/components/ui";
import { useAllProperties, useFavourites } from "@/hooks/useData";
import { favouritesStore } from "@/lib/db";
import { PropertyCard, PropertyCardSkeleton } from "./PropertyCard";

export function SavedProperties() {
  const { value: favourites, ready } = useFavourites();
  const { value: properties } = useAllProperties();
  const [confirmClear, setConfirmClear] = useState(false);

  const saved = useMemo(
    () =>
      favourites
        .map((id) => properties.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p) && p!.status !== "archived")
        .reverse(),
    [favourites, properties],
  );

  if (!ready) {
    return (
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <PropertyCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!saved.length) {
    return (
      <EmptyState
        icon={Heart}
        title="You haven't saved any properties yet"
        description="Tap the heart on any listing to add it to your shortlist. It will be waiting here next time you visit."
        action={<ButtonLink href="/properties/">Browse Properties</ButtonLink>}
      />
    );
  }

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted" aria-live="polite">
          <span className="font-medium text-ink">{saved.length}</span> saved {saved.length === 1 ? "property" : "properties"}.
          Tap the heart on a card to remove it.
        </p>
        <Button variant="ghost" size="sm" onClick={() => setConfirmClear(true)} className="self-start text-error hover:bg-error-soft">
          <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove all
        </Button>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {saved.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>
      <ConfirmDialog
        open={confirmClear}
        title="Remove all saved properties?"
        message="Your shortlist on this device will be cleared. The listings themselves are not affected."
        confirmLabel="Remove all"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          favouritesStore.set([]);
          setConfirmClear(false);
        }}
      />
    </>
  );
}
