"use client";

import { Eye, Inbox, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, ConfirmDialog, EmptyState, Modal } from "@/components/ui";
import { useAllProperties, useEnquiries } from "@/hooks/useData";
import { deleteEnquiry, setEnquiryStatus } from "@/lib/db";
import { formatDate } from "@/lib/format";
import type { Enquiry, EnquiryStatus } from "@/types";
import { AdminHeader } from "./AdminShell";
import { FilterSelect } from "./PropertiesManager";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./Toast";

export const ENQUIRY_STATUSES: { value: EnquiryStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "resolved", label: "Resolved" },
];

const SOURCE_LABELS: Record<Enquiry["source"], string> = {
  property: "Property page",
  contact: "Contact form",
  "list-property": "List a property",
};

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function EnquiriesManager() {
  const { value: enquiries, ready } = useEnquiries();
  const { value: properties } = useAllProperties();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<EnquiryStatus | "">("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiries
      .filter((e) => !status || e.status === status)
      .filter((e) => !q || `${e.fullName} ${e.email} ${e.phone} ${e.subject ?? ""} ${e.propertyTitle ?? ""} ${e.message}`.toLowerCase().includes(q));
  }, [enquiries, status, query]);

  const open = enquiries.find((e) => e.id === openId) ?? null;
  const toDelete = enquiries.find((e) => e.id === deleteId) ?? null;
  const linked = open?.propertyId ? properties.find((p) => p.id === open.propertyId) : undefined;

  const changeStatus = (id: string, value: EnquiryStatus) => {
    setEnquiryStatus(id, value);
    toast(`Marked as ${value}`);
  };

  return (
    <>
      <AdminHeader title="Enquiries" description="Messages from property pages and the contact form, stored in this browser." />

      {ready && enquiries.length === 0 ? (
        <EmptyState
          icon={Inbox}
          className="bg-white"
          title="No enquiries yet"
          description="Send one from any property page or the contact page, then come back here to manage it."
          action={<Link href="/contact/" className="text-sm font-medium text-forest underline-offset-4 hover:underline">Open the contact page</Link>}
        />
      ) : (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
            <SearchBox id="enq-search" value={query} onChange={setQuery} placeholder="Search name, email, property or message" />
            <FilterSelect id="enq-status" label="Filter by status" value={status} onChange={(v) => setStatus(v as EnquiryStatus | "")}>
              <option value="">All statuses</option>
              {ENQUIRY_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </FilterSelect>
          </div>
          <p className="mb-3 text-sm text-muted" aria-live="polite">{rows.length} of {enquiries.length} enquiries</p>

          <div className="overflow-x-auto border border-line bg-white">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-line bg-ivory/60 text-[11px] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">From</th>
                  <th scope="col" className="px-4 py-3 font-medium">About</th>
                  <th scope="col" className="px-4 py-3 font-medium">Received</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((e) => (
                  <tr key={e.id} className={e.status === "new" ? "bg-champagne-light/10" : undefined}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{e.fullName}</p>
                      <p className="text-xs text-muted">{e.email}</p>
                    </td>
                    <td className="max-w-[280px] px-4 py-3">
                      <p className="truncate">{e.propertyTitle ?? e.subject ?? "General enquiry"}</p>
                      <p className="truncate text-xs text-muted">{e.message}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(e.createdAt)}</td>
                    <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => setOpenId(e.id)}>
                          <Eye className="h-4 w-4" aria-hidden="true" /> View<span className="sr-only"> enquiry from {e.fullName}</span>
                        </Button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(e.id)}
                          aria-label={`Delete enquiry from ${e.fullName}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-ink/70 hover:bg-error-soft hover:text-error"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-14 text-center text-muted">No enquiries match your search.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Modal open={Boolean(open)} onClose={() => setOpenId(null)} title="Enquiry details" size="lg">
        {open && (
          <div className="space-y-6 p-6">
            <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
              <Detail label="Name" value={open.fullName} />
              <Detail label="Received" value={formatDateTime(open.createdAt)} />
              <Detail label="Email" value={open.email} />
              <Detail label="Phone" value={open.phone} />
              <Detail label="Source" value={SOURCE_LABELS[open.source]} />
              <Detail
                label="Property"
                value={
                  open.propertyTitle ? (
                    linked ? (
                      <Link href={`/properties/${linked.slug}/`} className="text-forest underline-offset-4 hover:underline">{open.propertyTitle}</Link>
                    ) : (
                      `${open.propertyTitle} (no longer listed)`
                    )
                  ) : (
                    "Not linked to a property"
                  )
                }
              />
              {open.subject && <Detail label="Subject" value={open.subject} />}
            </dl>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Message</p>
              <p className="mt-2 whitespace-pre-line border-l-2 border-champagne bg-ivory p-4 text-[15px] leading-relaxed">{open.message}</p>
            </div>
            <StatusPicker
              label="Status"
              value={open.status}
              options={ENQUIRY_STATUSES}
              onChange={(v) => changeStatus(open.id, v)}
            />
            <div className="flex justify-between border-t border-line pt-5">
              <Button variant="ghost" className="text-error hover:bg-error-soft" onClick={() => { setDeleteId(open.id); setOpenId(null); }}>
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
              </Button>
              <Button onClick={() => setOpenId(null)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this enquiry?"
        message={<>The enquiry from <strong className="font-medium text-ink">{toDelete?.fullName}</strong> will be permanently removed from this browser.</>}
        confirmLabel="Delete enquiry"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (toDelete) deleteEnquiry(toDelete.id);
          setDeleteId(null);
          toast("Enquiry deleted");
        }}
      />
    </>
  );
}

export function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">{label}</dt>
      <dd className="mt-1 break-words">{value}</dd>
    </div>
  );
}

export function SearchBox({ id, value, onChange, placeholder }: { id: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">{placeholder}</label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-xs border border-line-strong bg-white pl-10 pr-3 focus:border-forest focus:outline-none"
      />
    </div>
  );
}

export function StatusPicker<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={
              value === o.value
                ? "h-9 rounded-xs border border-forest bg-forest px-4 text-[13px] font-medium text-white"
                : "h-9 rounded-xs border border-line-strong px-4 text-[13px] font-medium text-ink/80 hover:border-forest"
            }
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
