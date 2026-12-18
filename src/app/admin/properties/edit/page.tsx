import type { Metadata } from "next";
import { Suspense } from "react";
import { EditProperty } from "@/components/admin/EditProperty";

export const metadata: Metadata = { title: "Edit Property" };

export default function EditPropertyPage() {
  return (
    <Suspense>
      <EditProperty />
    </Suspense>
  );
}
