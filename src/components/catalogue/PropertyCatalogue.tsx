"use client";

import { SearchX, SlidersHorizontal, X, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { PropertyCard, PropertyCardSkeleton } from "@/components/property/PropertyCard";
import { Button, EmptyState } from "@/components/ui";
import { AMENITY_LABELS, FURNISHING_LABELS, PURPOSE_LABELS, TYPE_LABELS } from "@/data/site";
import { usePublicProperties } from "@/hooks/useData";
import {
  applyFilters,
  countActiveFilters,
  parseFilters,
  serializeFilters,
  type PropertyFilters,
  type SortOption,
} from "@/lib/filters";
import { formatNairaCompact } from "@/lib/format";
import { FiltersPanel } from "./FiltersPanel";

const PAGE_SIZE = 6;

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest listings",
  "price-asc": "Lowest price",
  "price-desc": "Highest price",
};

export function PropertyCatalogue() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const filters = useMemo(() => parseFilters(new URLSearchParams(queryString)), [queryString]);

  const { value: properties, ready } = usePublicProperties();
  const results = useMemo(() => applyFilters(properties, filters), [properties, filters]);

  // Pagination: reset to the first page whenever the filters change.
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [lastQuery, setLastQuery] = useState(queryString);
  if (queryString !== lastQuery) {
    setLastQuery(queryString);
    setVisible(PAGE_SIZE);
  }

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchText, setSearchText] = useState(filters.q);
  const [lastQ, setLastQ] = useState(filters.q);
  if (filters.q !== lastQ) {
    setLastQ(filters.q);
    setSearchText(filters.q);
  }

  const setFilters = (changes: Partial<PropertyFilters>) => {
    const next = serializeFilters({ ...filters, ...changes });
    router.replace(`${pathname}${next ? `?${next}` : ""}`, { scroll: false });
  };

  const clearAll = () => {
    setSearchText("");
    router.replace(pathname, { scroll: false });
  };

  // Debounced keyword search.
  useEffect(() => {
    if (searchText.trim() === filters.q) return;
    const timer = setTimeout(() => {
      const next = serializeFilters({ ...filters, q: searchText.trim() });
      router.replace(`${pathname}${next ? `?${next}` : ""}`, { scroll: false });
    }, 350);
    return () => clearTimeout(timer);
  }, [searchText, filters, pathname, router]);

  const activeCount = countActiveFilters(filters);
  const chips = buildChips(filters);
  const shown = results.slice(0, visible);

  const drawerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  return (
    <div className="grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-12">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.16em]">Filters</h2>
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="text-[13px] text-forest underline-offset-4 hover:underline">
                Clear all
              </button>
            )}
          </div>
          <FiltersPanel filters={filters} onChange={setFilters} idPrefix="desktop" />
        </div>
      </aside>

      <div className="min-w-0">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="catalogue-search" className="sr-only">
              Search by name, area or address
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id="catalogue-search"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search by name, area or street"
              className="h-12 w-full rounded-xs border border-line-strong bg-white pl-11 pr-4 text-ink placeholder:text-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/10"
            />
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="h-12 flex-1 lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="filters-drawer"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters{activeCount > 0 && ` (${activeCount})`}
            </Button>
            <div className="relative flex-1 sm:w-52 sm:flex-none">
              <label htmlFor="catalogue-sort" className="sr-only">
                Sort properties
              </label>
              <select
                id="catalogue-sort"
                value={filters.sort}
                onChange={(e) => setFilters({ sort: e.target.value as SortOption })}
                className="h-12 w-full cursor-pointer appearance-none rounded-xs border border-line-strong bg-white px-4 pr-10 text-ink focus:border-forest focus:outline-none"
              >
                {Object.entries(SORT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Result count + active filters */}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line pb-5">
          <p className="text-sm text-muted" aria-live="polite">
            {ready ? (
              <>
                <span className="font-medium text-ink">{results.length}</span>{" "}
                {results.length === 1 ? "property" : "properties"} found
              </>
            ) : (
              "Loading properties…"
            )}
          </p>
          {chips.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <li key={chip.key}>
                  <button
                    type="button"
                    onClick={() => setFilters(chip.remove)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory px-3 py-1 text-xs text-ink transition-colors hover:border-forest"
                    aria-label={`Remove filter: ${chip.label}`}
                  >
                    {chip.label}
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={clearAll} className="px-1 py-1 text-xs font-medium text-forest underline-offset-4 hover:underline">
                  Clear all filters
                </button>
              </li>
            </ul>
          )}
        </div>

        {/* Results */}
        <div className="mt-8">
          {!ready ? (
            <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
              {Array.from({ length: 4 }, (_, i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          ) : results.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No properties match your search"
              description="Try widening your price range, choosing a different area or removing a filter or two."
              action={
                <Button onClick={clearAll} variant="primary">
                  Reset search
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
                {shown.map((property, i) => (
                  <PropertyCard key={property.id} property={property} priority={i < 2} />
                ))}
              </div>
              <div className="mt-12 flex flex-col items-center gap-4">
                <p className="text-sm text-muted">
                  Showing {shown.length} of {results.length}
                </p>
                <div className="h-0.5 w-48 bg-line" aria-hidden="true">
                  <div className="h-full bg-champagne transition-all" style={{ width: `${(shown.length / results.length) * 100}%` }} />
                </div>
                {shown.length < results.length && (
                  <Button variant="outline" size="lg" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                    Load more properties
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-labelledby="filters-title">
          <button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 animate-fade-in bg-forest-900/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            id="filters-drawer"
            ref={drawerRef}
            tabIndex={-1}
            className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-lift outline-none"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 id="filters-title" className="font-sans text-sm font-semibold uppercase tracking-[0.16em]">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ivory"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FiltersPanel filters={filters} onChange={setFilters} idPrefix="mobile" />
            </div>
            <div className="flex gap-3 border-t border-line p-4">
              <Button variant="outline" className="flex-1" onClick={clearAll}>
                Clear all
              </Button>
              <Button className="flex-1" onClick={() => setDrawerOpen(false)}>
                Show {results.length} {results.length === 1 ? "result" : "results"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface Chip {
  key: string;
  label: string;
  remove: Partial<PropertyFilters>;
}

function buildChips(f: PropertyFilters): Chip[] {
  const chips: Chip[] = [];
  if (f.q) chips.push({ key: "q", label: `"${f.q}"`, remove: { q: "" } });
  if (f.purpose) chips.push({ key: "purpose", label: PURPOSE_LABELS[f.purpose], remove: { purpose: "" } });
  if (f.location) chips.push({ key: "location", label: f.location, remove: { location: "" } });
  f.type.forEach((t) => chips.push({ key: `type-${t}`, label: TYPE_LABELS[t], remove: { type: f.type.filter((x) => x !== t) } }));
  if (f.minPrice != null) chips.push({ key: "min", label: `From ${formatNairaCompact(f.minPrice)}`, remove: { minPrice: null } });
  if (f.maxPrice != null) chips.push({ key: "max", label: `Up to ${formatNairaCompact(f.maxPrice)}`, remove: { maxPrice: null } });
  if (f.beds != null) chips.push({ key: "beds", label: `${f.beds === 5 ? "5+" : f.beds} bed`, remove: { beds: null } });
  if (f.baths != null) chips.push({ key: "baths", label: `${f.baths}+ bath`, remove: { baths: null } });
  f.furnishing.forEach((v) => chips.push({ key: `furn-${v}`, label: FURNISHING_LABELS[v], remove: { furnishing: f.furnishing.filter((x) => x !== v) } }));
  f.amenities.forEach((a) => chips.push({ key: `amen-${a}`, label: AMENITY_LABELS[a], remove: { amenities: f.amenities.filter((x) => x !== a) } }));
  return chips;
}

