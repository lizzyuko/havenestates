"use client";

import { Heart } from "lucide-react";
import { useFavourites } from "@/hooks/useData";
import { toggleFavourite } from "@/lib/db";
import { cn } from "@/lib/utils";

/**
 * Save / unsave a listing. Persists to localStorage and updates every view
 * (cards, header count, saved page) at once.
 */
export function FavouriteButton({
  propertyId,
  title,
  variant = "icon",
  className,
}: {
  propertyId: string;
  title: string;
  variant?: "icon" | "full";
  className?: string;
}) {
  const { value: favourites, ready } = useFavourites();
  const saved = ready && favourites.includes(propertyId);

  const onClick = (event: React.MouseEvent) => {
    // Cards are links: saving must not also open the listing.
    event.preventDefault();
    event.stopPropagation();
    toggleFavourite(propertyId);
  };

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn(
          "inline-flex h-11 items-center justify-center gap-2 rounded-xs border px-5 text-sm font-medium transition-colors",
          saved
            ? "border-champagne bg-champagne-light/40 text-forest-900"
            : "border-forest/25 text-forest hover:border-forest",
          className,
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-champagne text-champagne-dark")} aria-hidden="true" />
        {saved ? "Saved" : "Save property"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved properties` : `Save ${title}`}
      title={saved ? "Remove from saved" : "Save property"}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-forest shadow-soft backdrop-blur-sm transition hover:scale-105 hover:bg-white",
        className,
      )}
    >
      <Heart
        className={cn("h-[18px] w-[18px] transition-colors", saved && "fill-champagne text-champagne-dark")}
        strokeWidth={1.7}
        aria-hidden="true"
      />
    </button>
  );
}
