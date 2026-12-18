import type { Metadata } from "next";
import { SavedProperties } from "@/components/property/SavedProperties";
import { Container, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Saved Properties",
  description: "Your shortlist of saved Haven Estates properties.",
  robots: { index: false },
};

export default function SavedPage() {
  return (
    <>
      <section className="border-b border-line bg-ivory">
        <Container className="py-14 sm:py-20">
          <SectionHeading
            as="h1"
            eyebrow="Saved properties"
            title="Your shortlist"
            description="Properties you save are kept on this device, so you can come back, compare and book inspections when you're ready."
          />
        </Container>
      </section>
      <Container className="py-12 sm:py-16">
        <SavedProperties />
      </Container>
    </>
  );
}
