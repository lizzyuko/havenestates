"use client";

import { CalendarX, Eye, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { TIME_LABELS } from "@/components/forms/InspectionForm";
import { Button, ConfirmDialog, EmptyState, Modal } from "@/components/ui";
import { useAllProperties, useInspections } from "@/hooks/useData";
import { deleteInspection, setInspectionStatus } from "@/lib/db";
import { formatDate } from "@/lib/format";
import type { InspectionStatus } from "@/types";
import { AdminHeader } from "./AdminShell";
import { Detail, SearchBox, StatusPicker } from "./EnquiriesManager";
import { FilterSelect } from "./PropertiesManager";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./Toast";

const STATUSES: { value: InspectionStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export function InspectionsManager() {
  const { value: inspections, ready } = useInspections();
  const { value: properties } = useAllProperties();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<InspectionStatus | "">("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...inspections]
      .filter((i) => !status || i.status === status)
      .filter((i) => !q || `${i.fullName} ${i.email} ${i.phone} ${i.propertyTitle}`.toLowerCase().includes(q))
      .sort((a, b) => a.preferredDate.localeCompare(b.preferredDate));
  }, [inspections, status, query]);

  const open = inspections.find((i) => i.id === openId) ?? null;
  const toDelete = inspections.find((i) => i.id === deleteId) ?? null;
  const linked = open ? properties.find((p) => p.id === open.propertyId) : undefined;

  const changeStatus = (id: string, value: InspectionStatus) => {
    setInspectionStatus(id, value);
    toast(`Inspection ${value}`);
  };

  return (
    <>
      <AdminHeader title="Inspection requests" description="Viewing requests from property pages, sorted by preferred date." />

      {ready && inspections.length === 0 ? (
        <EmptyState
          icon={CalendarX}
          className="bg-white"
          title="No inspection requests yet"
          description="Request an inspection from any property page, then manage it here."
          action={<Link href="/properties/" className="text-sm font-medium text-forest underline-offset-4 hover:underline">Browse properties</Link>}
        />
      ) : (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
            <SearchBox id="insp-search" value={query} onChange={setQuery} placeholder="Search name, email or property" />
            <FilterSelect id="insp-status" label="Filter by status" value={status} onChange={(v) => setStatus(v as InspectionStatus | "")}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </FilterSelect>
          </div>
          <p className="mb-3 text-sm text-muted" aria-live="polite">{rows.length} of {inspections.length} requests</p>

          <div className="overflow-x-auto border border-line bg-white">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-line bg-ivory/60 text-[11px] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Property</th>
                  <th scope="col" className="px-4 py-3 font-medium">Requested by</th>
                  <th scope="col" className="px-4 py-3 font-medium">Preferred date</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((i) => (
                  <tr key={i.id}>
                    <td className="max-w-[240px] px-4 py-3">
                      <Link href={`/properties/${i.propertySlug}/`} className="block truncate font-medium hover:text-forest hover:underline">{i.propertyTitle}</Link>
                    </td>
                    <td className="px-4 py-3">
                      <p>{i.fullName}</p>
                      <p className="text-xs text-muted">{i.phone}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <p>{formatDate(i.preferredDate)}</p>
                      <p className="text-xs text-muted">{TIME_LABELS[i.preferredTime].split(" (")[0]}</p>
                    </td>
                    <td className="px-4 py-3">
                      <label htmlFor={`insp-status-${i.id}`} className="sr-only">Status for {i.fullName}</label>
                      <select
                        id={`insp-status-${i.id}`}
                        value={i.status}
                        onChange={(e) => changeStatus(i.id, e.target.value as InspectionStatus)}
                        className="h-9 rounded-xs border border-line-strong bg-white px-2 text-[13px] focus:border-forest focus:outline-none"
                      >
                        {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => setOpenId(i.id)}>
                          <Eye className="h-4 w-4" aria-hidden="true" /> View<span className="sr-only"> request from {i.fullName}</span>
                        </Button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(i.id)}
                          aria-label={`Delete request from ${i.fullName}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-ink/70 hover:bg-error-soft hover:text-error"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-14 text-center text-muted">No requests match your search.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Modal open={Boolean(open)} onClose={() => setOpenId(null)} title="Inspection request" size="lg">
        {open && (
          <div className="space-y-6 p-6">
            <div className="flex items-center justify-between gap-4 bg-ivory p-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Requested property</p>
                <p className="mt-1 font-serif text-xl">{open.propertyTitle}</p>
              </div>
              {linked ? (
                <Link href={`/properties/${linked.slug}/`} className="shrink-0 text-sm font-medium text-forest underline-offset-4 hover:underline">
                  View property
                </Link>
              ) : (
                <span className="text-xs text-muted">No longer listed</span>
              )}
            </div>
            <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
              <Detail label="Preferred date" value={formatDate(open.preferredDate)} />
              <Detail label="Preferred time" value={TIME_LABELS[open.preferredTime]} />
              <Detail label="Name" value={open.fullName} />
              <Detail label="Phone" value={open.phone} />
              <Detail label="Email" value={open.email} />
              <Detail label="Requested on" value={formatDate(open.createdAt)} />
            </dl>
            {open.message && (
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Message</p>
                <p className="mt-2 whitespace-pre-line border-l-2 border-champagne bg-ivory p-4 text-[15px] leading-relaxed">{open.message}</p>
              </div>
            )}
            <StatusPicker label="Status" value={open.status} options={STATUSES} onChange={(v) => changeStatus(open.id, v)} />
            <div className="flex items-center justify-between border-t border-line pt-5">
              <StatusBadge status={open.status} />
              <Button onClick={() => setOpenId(null)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this request?"
        message={<>The inspection request from <strong className="font-medium text-ink">{toDelete?.fullName}</strong> will be permanently removed from this browser.</>}
        confirmLabel="Delete request"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (toDelete) deleteInspection(toDelete.id);
          setDeleteId(null);
          toast("Request deleted");
        }}
      />
    </>
  );
}
