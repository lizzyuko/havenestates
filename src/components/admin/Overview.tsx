"use client";

import { ArrowRight, CalendarCheck, Heart, Home, KeyRound, MessageSquare, PlusCircle, Tag } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui";
import { useActivity, useAllProperties, useAdminSession, useEnquiries, useFavourites, useInspections } from "@/hooks/useData";
import { formatDate } from "@/lib/format";
import { AdminHeader } from "./AdminShell";
import { StatusBadge } from "./StatusBadge";

export function Overview() {
  const { value: properties } = useAllProperties();
  const { value: enquiries } = useEnquiries();
  const { value: inspections } = useInspections();
  const { value: favourites } = useFavourites();
  const { value: activity } = useActivity();
  const { value: session } = useAdminSession();

  const listed = properties.filter((p) => p.status !== "archived");
  const stats = [
    { label: "Total properties", value: listed.length, note: `${properties.length - listed.length} archived`, icon: Home, href: "/admin/properties/" },
    { label: "For sale", value: listed.filter((p) => p.purpose === "sale").length, note: "Not archived", icon: Tag, href: "/admin/properties/?purpose=sale" },
    { label: "For rent", value: listed.filter((p) => p.purpose === "rent").length, note: "Not archived", icon: KeyRound, href: "/admin/properties/?purpose=rent" },
    { label: "Total enquiries", value: enquiries.length, note: `${enquiries.filter((e) => e.status === "new").length} new`, icon: MessageSquare, href: "/admin/enquiries/" },
    { label: "Pending inspections", value: inspections.filter((i) => i.status === "pending").length, note: `${inspections.length} ${inspections.length === 1 ? "request" : "requests"} in total`, icon: CalendarCheck, href: "/admin/inspections/" },
    { label: "Saved on this device", value: favourites.length, note: `Saved ${activity.favouritesAdded} ${activity.favouritesAdded === 1 ? "time" : "times"} in total`, icon: Heart, href: "/saved/" },
  ];

  return (
    <>
      <AdminHeader
        title={`Welcome back${session ? `, ${session.name.split(" ")[0]}` : ""}`}
        description="A snapshot of listings and activity stored in this browser."
        actions={
          <ButtonLink href="/admin/properties/new/">
            <PlusCircle className="h-4 w-4" aria-hidden="true" /> Add property
          </ButtonLink>
        }
      />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ label, value, note, icon: Icon, href }) => (
          <li key={label}>
            <Link href={href} className="group flex items-start justify-between border border-line bg-white p-5 transition-shadow hover:shadow-soft">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{label}</p>
                <p className="mt-2 font-serif text-4xl text-forest">{value}</p>
                <p className="mt-1 text-xs text-muted">{note}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center bg-ivory text-champagne-dark transition-colors group-hover:bg-forest group-hover:text-white">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Panel title="Latest enquiries" href="/admin/enquiries/">
          {enquiries.length === 0 ? (
            <Empty text="No enquiries yet. Submit one from a property page or the contact form." />
          ) : (
            <ul className="divide-y divide-line">
              {enquiries.slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{e.fullName}</p>
                    <p className="truncate text-xs text-muted">{e.propertyTitle ?? e.subject ?? "General enquiry"} · {formatDate(e.createdAt)}</p>
                  </div>
                  <StatusBadge status={e.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Upcoming inspections" href="/admin/inspections/">
          {inspections.length === 0 ? (
            <Empty text="No inspection requests yet. Request one from any property page." />
          ) : (
            <ul className="divide-y divide-line">
              {[...inspections]
                .sort((a, b) => a.preferredDate.localeCompare(b.preferredDate))
                .slice(0, 5)
                .map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{i.propertyTitle}</p>
                      <p className="truncate text-xs text-muted">{i.fullName} · {formatDate(i.preferredDate)}</p>
                    </div>
                    <StatusBadge status={i.status} />
                  </li>
                ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-sans text-sm font-semibold">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-[13px] text-forest hover:underline">
          View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
      {children}
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="px-5 py-8 text-center text-sm text-muted">{text}</p>;
}
