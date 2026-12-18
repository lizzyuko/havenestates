import { ArrowUpRight, Bath, BedDouble, MapPin, Ruler } from "lucide-react";
import Link from "next/link";
import { Badge, PropertyImage } from "@/components/ui";
import { PURPOSE_LABELS, TYPE_LABELS } from "@/data/site";
import { formatLocation, formatNaira } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Property } from "@/types";
import { FavouriteButton } from "./FavouriteButton";

export function propertyHref(slug: string) {
  return `/properties/${slug}/`;
}

/** The listing card used on the homepage, catalogue and saved page. */
export function PropertyCard({
  property,
  priority = false,
  className,
}: {
  property: Property;
  priority?: boolean;
  className?: string;
}) {
  const href = propertyHref(property.slug);
  const isLand = property.type === "land";

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden border border-line bg-white transition-shadow duration-500 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ivory-dark">
        <PropertyImage
          src={property.images[0]}
          alt={`${property.title}, ${formatLocation(property)}`}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
          className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone={property.purpose === "sale" ? "forest" : "overlay"}>{PURPOSE_LABELS[property.purpose]}</Badge>
            {property.featured && <Badge tone="gold">Featured</Badge>}
          </div>
          {/* Sits above the stretched link so it can be clicked on its own. */}
          <FavouriteButton propertyId={property.id} title={property.title} className="relative z-10" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-champagne-dark">
          {TYPE_LABELS[property.type]}
        </p>
        <h3 className="mt-2 text-[1.35rem] leading-snug">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {property.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {formatLocation(property)}
        </p>

        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-[13px] text-ink/80">
          {isLand ? (
            <li className="flex items-center gap-1.5">
              <Ruler className="h-4 w-4 text-muted" aria-hidden="true" />
              {property.sizeSqm.toLocaleString()} sqm plot
            </li>
          ) : (
            <>
              <li className="flex items-center gap-1.5">
                <BedDouble className="h-4 w-4 text-muted" aria-hidden="true" />
                {property.bedrooms} {property.bedrooms === 1 ? "Bed" : "Beds"}
              </li>
              <li className="flex items-center gap-1.5">
                <Bath className="h-4 w-4 text-muted" aria-hidden="true" />
                {property.bathrooms} {property.bathrooms === 1 ? "Bath" : "Baths"}
              </li>
              <li className="flex items-center gap-1.5">
                <Ruler className="h-4 w-4 text-muted" aria-hidden="true" />
                {property.sizeSqm.toLocaleString()} sqm
              </li>
            </>
          )}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <p className="font-serif text-[1.45rem] leading-none text-forest">
            {formatNaira(property.price)}
            {property.purpose === "rent" && <span className="ml-1 font-sans text-xs text-muted">/ year</span>}
          </p>
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-forest transition-colors group-hover:text-champagne-dark"
          >
            View Details
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="animate-pulse border border-line bg-white" aria-hidden="true">
      <div className="aspect-[4/3] bg-ivory-dark" />
      <div className="space-y-3 p-6">
        <div className="h-3 w-20 bg-ivory-dark" />
        <div className="h-5 w-3/4 bg-ivory-dark" />
        <div className="h-3 w-1/2 bg-ivory-dark" />
        <div className="h-px bg-line" />
        <div className="h-6 w-1/3 bg-ivory-dark" />
      </div>
    </div>
  );
}
