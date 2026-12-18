import type { Metadata } from "next";
import { PropertyDetails } from "@/components/property/PropertyDetails";
import { SEED_PROPERTIES } from "@/data/properties";
import { formatLocation } from "@/lib/format";

// Static export: one HTML page per seed listing is generated at build time.
// Listings created later in the admin dashboard are rendered client-side
// by the not-found page (see README, "Dynamic listings on a static host").
export const dynamicParams = false;

export function generateStaticParams() {
  return SEED_PROPERTIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/properties/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const property = SEED_PROPERTIES.find((p) => p.slug === slug);
  if (!property) return {};
  const description = property.description.slice(0, 155).trim() + "…";
  return {
    title: `${property.title}, ${formatLocation(property)}`,
    description,
    openGraph: { title: property.title, description, images: property.images.slice(0, 1) },
  };
}

export default async function PropertyDetailsPage({ params }: PageProps<"/properties/[slug]">) {
  const { slug } = await params;
  // Data is read on the client from localStorage, so admin edits are reflected.
  return <PropertyDetails slug={slug} />;
}
