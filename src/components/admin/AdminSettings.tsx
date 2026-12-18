"use client";

import { LogOut, RotateCcw, ShieldAlert, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ConfirmDialog, Notice } from "@/components/ui";
import { DEMO_ADMIN } from "@/data/site";
import { useAdminSession } from "@/hooks/useData";
import { signOut } from "@/lib/auth";
import { resetDemoData } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { AdminHeader } from "./AdminShell";
import { useToast } from "./Toast";

export function AdminSettings() {
  const { value: session } = useAdminSession();
  const router = useRouter();
  const toast = useToast();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <>
      <AdminHeader title="Settings" description="Your demo profile and data controls." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border border-line bg-white p-6">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-forest text-white">
              <UserRound className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl">{session?.name ?? DEMO_ADMIN.name}</h2>
              <p className="text-sm text-muted">{session?.email ?? DEMO_ADMIN.email}</p>
            </div>
          </div>
          <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
            <div className="flex justify-between py-3"><dt className="text-muted">Role</dt><dd>Administrator (demo)</dd></div>
            <div className="flex justify-between py-3"><dt className="text-muted">Signed in</dt><dd>{session ? formatDate(session.signedInAt) : "–"}</dd></div>
            <div className="flex justify-between py-3"><dt className="text-muted">Session ends</dt><dd>When this tab is closed</dd></div>
          </dl>
          <Button
            variant="outline"
            className="mt-6"
            onClick={() => {
              signOut();
              router.push("/admin/");
            }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" /> Logout
          </Button>
        </section>

        <section className="border border-line bg-white p-6">
          <h2 className="flex items-center gap-2 text-2xl">
            <ShieldAlert className="h-5 w-5 text-champagne-dark" aria-hidden="true" /> Demo account
          </h2>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex gap-3"><dt className="w-20 text-muted">Email</dt><dd className="font-mono">{DEMO_ADMIN.email}</dd></div>
            <div className="flex gap-3"><dt className="w-20 text-muted">Password</dt><dd className="font-mono">{DEMO_ADMIN.password}</dd></div>
          </dl>
          <Notice tone="warning" className="mt-5" title="Demonstration only">
            This login runs entirely in the browser and its credentials are public. It shows how an admin area works
            but provides no real security. All data lives in this browser&apos;s localStorage.
          </Notice>
        </section>

        <section className="border border-line bg-white p-6 lg:col-span-2">
          <h2 className="text-2xl">Reset demo data</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Restores the original 16 listings and clears every enquiry, inspection request and saved property on this
            device. Useful before presenting the demo to someone new.
          </p>
          <Button variant="danger" className="mt-5" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset demo data
          </Button>
        </section>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset all demo data?"
        message="Listings will return to their original state, and all enquiries, inspection requests and saved properties in this browser will be deleted. You will stay signed in."
        confirmLabel="Reset data"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
          toast("Demo data restored");
        }}
      />
    </>
  );
}
