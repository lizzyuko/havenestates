"use client";

import {
  ArrowLeft,
  Bath,
  BedDouble,
  CalendarCheck,
  Car,
  ChevronRight,
  Home,
  MapPin,
  MapPinOff,
  MessageSquare,
  Ruler,
  Sofa,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { InspectionForm } from "@/components/forms/InspectionForm";
import { Badge, ButtonLink, Container, EmptyState, Notice } from "@/components/ui";
import { AMENITY_LABELS, FURNISHING_LABELS, PURPOSE_LABELS, STATUS_LABELS, TYPE_LABELS } from "@/data/site";
import { useAllProperties } from "@/hooks/useData";
import { isPubliclyListed } from "@/lib/db";
import { formatDate, formatLocation, formatNaira } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Property } from "@/types";
import { AMENITY_ICONS } from "./amenityIcons";
import { FavouriteButton } from "./FavouriteButton";
import { Gallery } from "./Gallery";
import { PropertyCard } from "./PropertyCard";

/**
 * Full listing page. Reads from the shared local store, so edits made in
 * the admin dashboard show here immediately.
 */
export function PropertyDetails({ slug }: { slug: string }) {
  const { value: properties, ready } = useAllProperties();
  const property = properties.find((p) => p.slug === slug);

  if (!ready) return <DetailsSkeleton />;

  if (!property || property.status === "archived") {
    return (
      <Container className="py-20">
        <EmptyState
          icon={MapPinOff}
          title="This listing is no longer available"
          description="It may have been removed or archived. Browse our current properties to find something similar."
          action={<ButtonLink href="/properties/">Browse properties</ButtonLink>}
        />
      </Container>
    );
  }

  return <Listing property={property} all={properties} />;
}

function Listing({ property, all }: { property: Property; all: Property[] }) {
  const [tab, setTab] = useState<"inspection" | "enquiry">("inspection");
  const formsRef = useRef<HTMLDivElement>(null);
  const isLand = property.type === "land";

  const similar = useMemo(
    () =>
      all
        .filter((p) => p.id !== property.id && isPubliclyListed(p))
        .map((p) => ({
          p,
          score: (p.city === property.city ? 2 : 0) + (p.purpose === property.purpose ? 2 : 0) + (p.type === property.type ? 1 : 0),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(({ p }) => p),
    [all, property],
  );

  const openForm = (which: "inspection" | "enquiry") => {
    setTab(which);
    formsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // Focus the first field once the tab has rendered.
    setTimeout(() => formsRef.current?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true }), 400);
  };

  const facts = [
    !isLand && { icon: BedDouble, label: "Bedrooms", value: property.bedrooms },
    !isLand && { icon: Bath, label: "Bathrooms", value: property.bathrooms },
    !isLand && { icon: Car, label: "Parking", value: property.parkingSpaces },
    { icon: Ruler, label: isLand ? "Plot size" : "Floor area", value: `${property.sizeSqm.toLocaleString()} sqm` },
    { icon: Home, label: "Type", value: TYPE_LABELS[property.type] },
    !isLand && { icon: Sofa, label: "Furnishing", value: FURNISHING_LABELS[property.furnishing] },
  ].filter(Boolean) as { icon: typeof Home; label: string; value: string | number }[];

  const specs: [string, string][] = [
    ["Reference", property.id.toUpperCase()],
    ["Purpose", PURPOSE_LABELS[property.purpose]],
    ["Property type", TYPE_LABELS[property.type]],
    ["Price", `${formatNaira(property.price)}${property.purpose === "rent" ? " per year" : ""}`],
    ["Location", formatLocation(property)],
    ["Address", property.address],
    ...(!isLand
      ? ([
          ["Bedrooms", String(property.bedrooms)],
          ["Bathrooms", String(property.bathrooms)],
          ["Parking spaces", String(property.parkingSpaces)],
          ["Furnishing", FURNISHING_LABELS[property.furnishing]],
        ] as [string, string][])
      : []),
    [isLand ? "Plot size" : "Floor area", `${property.sizeSqm.toLocaleString()} sqm`],
    ["Listing status", STATUS_LABELS[property.status]],
    ["Date listed", formatDate(property.dateAdded)],
  ];

  return (
    <>
      <Container className="pt-6 sm:pt-8">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted">
            <li>
              <Link href="/" className="hover:text-forest">
                Home
              </Link>
            </li>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <li>
              <Link href="/properties/" className="hover:text-forest">
                Properties
              </Link>
            </li>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <li aria-current="page" className="truncate text-ink">
              {property.title}
            </li>
          </ol>
        </nav>

        <Gallery images={property.images} title={property.title} />
      </Container>

      <Container className="grid gap-12 py-10 sm:py-14 lg:grid-cols-[1fr_400px] lg:gap-16">
        <div className="min-w-0">
          {/* Title block */}
          <div className="flex flex-wrap gap-2">
            <Badge tone={property.purpose === "sale" ? "forest" : "champagne"}>{PURPOSE_LABELS[property.purpose]}</Badge>
            <Badge>{TYPE_LABELS[property.type]}</Badge>
            {property.status !== "active" && <Badge tone="warning">{STATUS_LABELS[property.status]}</Badge>}
          </div>
          <h1 className="mt-4 text-4xl leading-tight sm:text-5xl">{property.title}</h1>
          <p className="mt-3 flex items-center gap-2 text-muted">
            <MapPin className="h-4 w-4 shrink-0 text-champagne-dark" aria-hidden="true" />
            {property.address}
          </p>

          <div className="mt-8 flex flex-col gap-5 border-y border-line py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                {property.purpose === "rent" ? "Annual rent" : "Asking price"}
              </p>
              <p className="mt-1 font-serif text-4xl text-forest">
                {formatNaira(property.price)}
                {property.purpose === "rent" && <span className="ml-1 font-sans text-base text-muted">/ year</span>}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <FavouriteButton propertyId={property.id} title={property.title} variant="full" />
              <button
                type="button"
                onClick={() => openForm("inspection")}
                className="inline-flex h-11 items-center gap-2 rounded-xs bg-forest px-5 text-sm font-medium text-white transition-colors hover:bg-forest-900"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" /> Book an inspection
              </button>
            </div>
          </div>

          {property.status !== "active" && (
            <Notice tone="warning" className="mt-6" title={`This property is ${STATUS_LABELS[property.status].toLowerCase()}.`}>
              You can still send an enquiry and we&apos;ll let you know if it becomes available or suggest similar
              homes.
            </Notice>
          )}

          {/* Key facts */}
          <ul className="mt-8 grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
            {facts.map(({ icon: Icon, label, value }) => (
              <li key={label} className="flex items-center gap-4 bg-white p-5">
                <Icon className="h-5 w-5 shrink-0 text-champagne-dark" strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted">{label}</p>
                  <p className="mt-0.5 text-[15px] font-medium">{value}</p>
                </div>
              </li>
            ))}
          </ul>

          <section className="mt-14" aria-labelledby="about-heading">
            <h2 id="about-heading" className="text-3xl">
              About this property
            </h2>
            <div className="mt-5 space-y-4 text-[15.5px] leading-[1.8] text-ink/85">
              {property.description.split(/\n+/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </section>

          {property.amenities.length > 0 && (
            <section className="mt-14" aria-labelledby="amenities-heading">
              <h2 id="amenities-heading" className="text-3xl">
                Amenities
              </h2>
              <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                {property.amenities.map((a) => {
                  const Icon = AMENITY_ICONS[a] ?? Home;
                  return (
                    <li key={a} className="flex items-center gap-3 text-[15px]">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-ivory text-forest">
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      {AMENITY_LABELS[a] ?? a}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="mt-14" aria-labelledby="specs-heading">
            <h2 id="specs-heading" className="text-3xl">
              Key specifications
            </h2>
            <dl className="mt-6 grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
              {specs.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 border-b border-line py-3.5 text-[14.5px]">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {/* Forms */}
        <aside className="lg:relative">
          <div ref={formsRef} className="scroll-mt-24 border border-line bg-white shadow-soft lg:sticky lg:top-28">
            <div className="grid grid-cols-2 border-b border-line" role="tablist" aria-label="Contact options">
              {([
                ["inspection", "Request inspection", CalendarCheck],
                ["enquiry", "Send enquiry", MessageSquare],
              ] as const).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  id={`tab-${value}`}
                  aria-selected={tab === value}
                  aria-controls={`panel-${value}`}
                  onClick={() => setTab(value)}
                  className={cn(
                    "flex items-center justify-center gap-2 px-3 py-4 text-[13px] font-medium transition-colors",
                    tab === value ? "bg-white text-forest shadow-[inset_0_-2px_0_var(--color-champagne)]" : "bg-ivory text-muted hover:text-ink",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
            <div className="p-6">
              <div id="panel-inspection" role="tabpanel" aria-labelledby="tab-inspection" hidden={tab !== "inspection"}>
                <p className="mb-5 text-sm leading-relaxed text-muted">
                  Choose a day and time to view {property.title}. We&apos;ll confirm by phone.
                </p>
                <InspectionForm property={property} />
              </div>
              <div id="panel-enquiry" role="tabpanel" aria-labelledby="tab-enquiry" hidden={tab !== "enquiry"}>
                <p className="mb-5 text-sm leading-relaxed text-muted">
                  Ask about price, availability, documents or anything else.
                </p>
                <EnquiryForm property={property} />
              </div>
            </div>
          </div>
        </aside>
      </Container>

      {similar.length > 0 && (
        <section className="border-t border-line bg-ivory py-16 sm:py-20" aria-labelledby="similar-heading">
          <Container>
            <div className="mb-10 flex items-end justify-between gap-6">
              <h2 id="similar-heading" className="text-3xl sm:text-4xl">
                You may also like
              </h2>
              <Link href="/properties/" className="hidden items-center gap-1.5 text-sm font-medium text-forest hover:underline sm:inline-flex">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to all properties
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {similar.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

function DetailsSkeleton() {
  return (
    <Container className="animate-pulse py-8" aria-hidden="true">
      <div className="h-4 w-48 bg-ivory-dark" />
      <div className="mt-6 aspect-[16/9] bg-ivory-dark" />
      <div className="mt-10 h-10 w-2/3 bg-ivory-dark" />
      <div className="mt-4 h-4 w-1/3 bg-ivory-dark" />
    </Container>
  );
}
