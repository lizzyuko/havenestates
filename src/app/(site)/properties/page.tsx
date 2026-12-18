import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertyCatalogue } from "@/components/catalogue/PropertyCatalogue";
import { PropertyCardSkeleton } from "@/components/property/PropertyCard";
import { Container, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Properties",
  description: "Browse homes, apartments and land for sale and rent across Lagos and Abuja.",
};

export default function PropertiesPage() {
  return (
    <>
      <section className="border-b border-line bg-ivory">
        <Container className="py-14 sm:py-20">
          <SectionHeading
            as="h1"
            eyebrow="Property catalogue"
            title="Available properties"
            description="Homes, apartments and land for sale and rent across Lagos and Abuja. Combine filters to narrow your search; your selection is saved in the page address, so you can share or bookmark it."
          />
        </Container>
      </section>
      <Container className="py-10 sm:py-14">
        {/* useSearchParams needs a Suspense boundary in a static export. */}
        <Suspense
          fallback={
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          }
        >
          <PropertyCatalogue />
        </Suspense>
      </Container>
    </>
  );
}
