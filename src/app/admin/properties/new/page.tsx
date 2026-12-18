import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/AdminShell";
import { PropertyForm } from "@/components/admin/PropertyForm";

export const metadata: Metadata = { title: "Add Property" };

export default function NewPropertyPage() {
  return (
    <>
      <AdminHeader title="Add property" description="New listings are saved in this browser and appear in the catalogue immediately." />
      <PropertyForm />
    </>
  );
}
