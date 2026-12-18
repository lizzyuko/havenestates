import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";
import { SEED_PROPERTIES } from "@/data/properties";

// Static export: one HTML page per seed listing is generated at build time.
// Listings added later in the admin dashboard are handled client-side
// (see README, "Dynamic listings on a static host").
export const dynamicParams = false;

export function generateStaticParams() {
  return SEED_PROPERTIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/properties/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const property = SEED_PROPERTIES.find((p) => p.slug === slug);
  return property ? { title: property.title, description: property.description.slice(0, 155) } : {};
}

export default async function PropertyDetailsPage({ params }: PageProps<"/properties/[slug]">) {
  const { slug } = await params;
  const property = SEED_PROPERTIES.find((p) => p.slug === slug);
  if (!property) notFound();

  return (
    <PhasePlaceholder
      phase={4}
      eyebrow={`${property.area}, ${property.city}`}
      title={property.title}
      description="The full gallery, specifications, amenities, inspection form and enquiry form for this listing are built in Phase 4."
    />
  );
}
