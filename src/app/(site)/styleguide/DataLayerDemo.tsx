"use client";

import { Heart, RotateCcw } from "lucide-react";
import { Badge, Button, PropertyImage } from "@/components/ui";
import { PURPOSE_LABELS, TYPE_LABELS } from "@/data/site";
import { useActivity, useAllProperties, useFavourites } from "@/hooks/useData";
import { resetDemoData, toggleFavourite } from "@/lib/db";
import { formatLocation, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Live view of the localStorage data layer: seeded listings, favourites
 * that survive a refresh, and the demo reset.
 */
export function DataLayerDemo() {
  const { value: properties, ready } = useAllProperties();
  const { value: favourites } = useFavourites();
  const { value: activity } = useActivity();

  if (!ready) {
    return <p className="text-sm text-muted">Loading local data…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Listings in storage" value={properties.length} />
        <Stat label="Saved on this device" value={favourites.length} />
        <Stat label="Times a listing was saved" value={activity.favouritesAdded} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Tap a heart, then refresh the page: saved listings persist. Reset restores the original demo data.
        </p>
        <Button variant="outline" size="sm" onClick={resetDemoData}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset demo data
        </Button>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {properties.map((p) => {
          const saved = favourites.includes(p.id);
          return (
            <li key={p.id} className="group overflow-hidden border border-line bg-white">
              <div className="relative aspect-[4/3] overflow-hidden">
                <PropertyImage
                  src={p.images[0]}
                  alt={p.title}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <Badge tone="overlay" className="absolute left-3 top-3">
                  {PURPOSE_LABELS[p.purpose]}
                </Badge>
                <button
                  type="button"
                  onClick={() => toggleFavourite(p.id)}
                  aria-pressed={saved}
                  aria-label={saved ? `Remove ${p.title} from saved` : `Save ${p.title}`}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-forest backdrop-blur-sm transition hover:bg-white"
                >
                  <Heart className={cn("h-4 w-4", saved && "fill-champagne text-champagne-dark")} aria-hidden="true" />
                </button>
              </div>
              <div className="p-4">
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted">{TYPE_LABELS[p.type]}</p>
                <h3 className="mt-1 text-lg leading-snug">{p.title}</h3>
                <p className="mt-0.5 text-xs text-muted">{formatLocation(p)}</p>
                <p className="mt-3 text-sm font-medium text-forest">{formatPrice(p, true)}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border border-line bg-white p-5">
      <p className="font-serif text-4xl text-forest">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted">{label}</p>
    </div>
  );
}
