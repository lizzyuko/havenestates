import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertiesManager } from "@/components/admin/PropertiesManager";

export const metadata: Metadata = { title: "Properties" };

export default function AdminPropertiesPage() {
  return (
    <Suspense>
      <PropertiesManager />
    </Suspense>
  );
}
