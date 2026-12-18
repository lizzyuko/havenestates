"use client";

import { Archive, ArchiveRestore, ExternalLink, Pencil, PlusCircle, Search, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { propertyHref } from "@/components/property/PropertyCard";
import { ButtonLink, ConfirmDialog, PropertyImage } from "@/components/ui";
import { PURPOSE_LABELS, STATUS_LABELS, TYPE_LABELS } from "@/data/site";
import { useAllProperties } from "@/hooks/useData";
import { deleteProperty, setPropertyStatus, updateProperty } from "@/lib/db";
import { formatLocation, formatNairaCompact } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ListingStatus, Property } from "@/types";
import { AdminHeader } from "./AdminShell";
import { useToast } from "./Toast";

export function PropertiesManager() {
  const { value: properties, ready } = useAllProperties();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  const purpose = params.get("purpose") === "sale" || params.get("purpose") === "rent" ? params.get("purpose")! : "";
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ListingStatus | "">("");
  const [toDelete, setToDelete] = useState<Property | null>(null);

  const setPurpose = (value: string) => router.replace(value ? `${pathname}?purpose=${value}` : pathname, { scroll: false });

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...properties]
      .filter((p) => !purpose || p.purpose === purpose)
      .filter((p) => !status || p.status === status)
      .filter((p) => !q || `${p.title} ${p.area} ${p.city} ${p.address} ${p.id}`.toLowerCase().includes(q))
      .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));
  }, [properties, purpose, status, query]);

  return (
    <>
      <AdminHeader
        title="Properties"
        description="Every listing, including archived ones. Changes appear on the public site straight away."
        actions={
          <ButtonLink href="/admin/properties/new/">
            <PlusCircle className="h-4 w-4" aria-hidden="true" /> Add property
          </ButtonLink>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <label htmlFor="admin-prop-search" className="sr-only">Search properties</label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            id="admin-prop-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, area or reference"
            className="h-11 w-full rounded-xs border border-line-strong bg-white pl-10 pr-3 focus:border-forest focus:outline-none"
          />
        </div>
        <FilterSelect id="admin-prop-purpose" label="Filter by purpose" value={purpose} onChange={setPurpose}>
          <option value="">All purposes</option>
          <option value="sale">For Sale</option>
          <option value="rent">For Rent</option>
        </FilterSelect>
        <FilterSelect id="admin-prop-status" label="Filter by status" value={status} onChange={(v) => setStatus(v as ListingStatus | "")}>
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </FilterSelect>
      </div>

      <p className="mb-3 text-sm text-muted" aria-live="polite">
        {ready ? `${rows.length} of ${properties.length} properties` : "Loading…"}
      </p>

      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-line bg-ivory/60 text-[11px] uppercase tracking-[0.14em] text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Property</th>
              <th scope="col" className="px-4 py-3 font-medium">Price</th>
              <th scope="col" className="px-4 py-3 font-medium">Purpose</th>
              <th scope="col" className="px-4 py-3 font-medium">Type</th>
              <th scope="col" className="px-4 py-3 font-medium">Status</th>
              <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Featured</span><Star className="h-3.5 w-3.5" aria-hidden="true" /></th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((p) => (
              <tr key={p.id} className={cn("align-middle", p.status === "archived" && "bg-ivory/40 text-muted")}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden">
                      <PropertyImage src={p.images[0]} alt="" fill sizes="64px" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{p.title}</p>
                      <p className="truncate text-xs text-muted">{formatLocation(p)} · {p.id.toUpperCase()}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3">{formatNairaCompact(p.price)}{p.purpose === "rent" && <span className="text-xs text-muted"> /yr</span>}</td>
                <td className="px-4 py-3">{PURPOSE_LABELS[p.purpose]}</td>
                <td className="px-4 py-3">{TYPE_LABELS[p.type]}</td>
                <td className="px-4 py-3">
                  <label htmlFor={`status-${p.id}`} className="sr-only">Status for {p.title}</label>
                  <select
                    id={`status-${p.id}`}
                    value={p.status}
                    onChange={(e) => {
                      setPropertyStatus(p.id, e.target.value as ListingStatus);
                      toast(`Status changed to ${STATUS_LABELS[e.target.value as ListingStatus]}`);
                    }}
                    className="h-9 rounded-xs border border-line-strong bg-white px-2 text-[13px] text-ink focus:border-forest focus:outline-none"
                  >
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      updateProperty(p.id, { featured: !p.featured });
                      toast(p.featured ? "Removed from featured" : "Marked as featured");
                    }}
                    aria-pressed={p.featured}
                    aria-label={p.featured ? `Unfeature ${p.title}` : `Feature ${p.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-ivory"
                  >
                    <Star className={cn("h-4 w-4", p.featured ? "fill-champagne text-champagne-dark" : "text-muted")} aria-hidden="true" />
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <IconLink href={propertyHref(p.slug)} label={`View ${p.title} on the website`} icon={ExternalLink} />
                    <IconLink href={`/admin/properties/edit/?id=${encodeURIComponent(p.id)}`} label={`Edit ${p.title}`} icon={Pencil} />
                    <IconButton
                      label={p.status === "archived" ? `Restore ${p.title}` : `Archive ${p.title}`}
                      icon={p.status === "archived" ? ArchiveRestore : Archive}
                      onClick={() => {
                        const next = p.status === "archived" ? "active" : "archived";
                        setPropertyStatus(p.id, next);
                        toast(next === "archived" ? "Listing archived" : "Listing restored");
                      }}
                    />
                    <IconButton label={`Delete ${p.title}`} icon={Trash2} danger onClick={() => setToDelete(p)} />
                  </div>
                </td>
              </tr>
            ))}
            {ready && rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-14 text-center text-sm text-muted">
                  No properties match. Try a different search or filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this property?"
        message={
          <>
            <strong className="font-medium text-ink">{toDelete?.title}</strong> will be removed from the catalogue
            and from visitors&apos; saved lists. This can&apos;t be undone, except by resetting all demo data. To hide
            it temporarily, archive it instead.
          </>
        }
        confirmLabel="Delete property"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) {
            deleteProperty(toDelete.id);
            toast("Property deleted");
          }
          setToDelete(null);
        }}
      />
    </>
  );
}

export function FilterSelect({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-xs border border-line-strong bg-white px-3 text-ink focus:border-forest focus:outline-none sm:w-44"
      >
        {children}
      </select>
    </div>
  );
}

function IconLink({ href, label, icon: Icon }: { href: string; label: string; icon: typeof Pencil }) {
  return (
    <Link href={href} aria-label={label} title={label} className="flex h-9 w-9 items-center justify-center rounded-full text-ink/70 hover:bg-ivory hover:text-forest">
      <Icon className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

function IconButton({ label, icon: Icon, onClick, danger }: { label: string; icon: typeof Pencil; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full text-ink/70 hover:bg-ivory",
        danger ? "hover:bg-error-soft hover:text-error" : "hover:text-forest",
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
